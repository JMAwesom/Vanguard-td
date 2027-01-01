import { MAP_DEFINITIONS, type DifficultyId, type MapId, type TowerType } from './types';
import type { FabricationMaterialId } from './profile';

export type CampaignTheater = 'hub' | 'europe' | 'asia' | 'heartland';
export type CampaignWeather = 'clear' | 'rain' | 'snow' | 'dust' | 'ember';
export type CampaignSlot = 'map1' | 'map2' | 'map3' | 'front_a' | 'front_b' | 'front_c';

export const CONTRACTS_LEVEL_REQ = 50;
export const FORGE_LEVEL_REQ = 75;
export const SANDBOX_LEVEL_REQ = 125;

export interface CampaignThemeOverride {
  name: string;
  terrainNote: string;
  skyColor: number;
  fogColor: number;
  fogDensity: number;
  groundColor: number;
  accentColor: number;
  waterColor: number;
  roadColor: number;
  weather: CampaignWeather;
}

export interface CampaignMapNode {
  /** Side operation: open with its difficulty and never required for progression. */
  optional?: boolean;
  /** Unique key, e.g. 'easy:map1' or 'expert:front_b' */
  key: string;
  difficulty: DifficultyId;
  slot: CampaignSlot;
  order: 1 | 2 | 3 | 4;
  isCrossroads?: boolean;
  theater: CampaignTheater;
  theaterLabel: string;
  name: string;
  region: string;
  description: string;
  /** Playable underlying geometry map */
  baseMapId: MapId;
  /** Visual biome override applied when launching this campaign node */
  theme: CampaignThemeOverride;
  /** Normalized 2D globe coordinates (-1..1) for the interactive theater map */
  globePos: { lon: number; lat: number };
  rewardCredits: number;
  rewardMaterials?: Partial<Record<FabricationMaterialId, number>>;
}

export interface CampaignOperationDef {
  id: DifficultyId;
  codename: string;
  title: string;
  faction: string;
  levelReq: number;
  maxWaves: number;
  startCash: number;
  lore: string;
  accentHex: string;
  threatRating: string;
  allFrontsBonusCredits: number;
  allFrontsBonusMaterials: Partial<Record<FabricationMaterialId, number>>;
  nodes: CampaignMapNode[];
}

export const CAMPAIGN_OPERATIONS: Record<DifficultyId, CampaignOperationDef> = {
  easy: {
    id: 'easy',
    codename: 'OPERATION GREENLINE',
    title: 'Insurgent Uprising',
    faction: 'Splinter Militia Cells',
    levelReq: 1,
    maxWaves: 18,
    startCash: 750,
    lore: 'Local splinter militias have seized regional border towns and rural highways, attempting to cut off Vanguard supply convoys before reinforcements arrive.',
    accentHex: '#f0ad42',
    threatRating: 'LOW · ALPHA',
    allFrontsBonusCredits: 450,
    allFrontsBonusMaterials: { iron_core: 2, recon_chip: 1 },
    nodes: [
      {
        key: 'easy:map1',
        difficulty: 'easy',
        slot: 'map1',
        order: 1,
        theater: 'hub',
        theaterLabel: 'Regional Staging',
        name: 'Border Checkpoint',
        region: 'Sector 01 · North Ridge',
        description: 'Rural highway checkpoint backed by layered mountain ridges.',
        baseMapId: 'military_base',
        theme: {
          name: 'Border Checkpoint',
          terrainNote: 'Rural Highway · Mountain Ridge',
          skyColor: 0x9ec0d8,
          fogColor: 0xb2ccd9,
          fogDensity: 0.0085,
          groundColor: 0x5c6e46,
          accentColor: 0x435133,
          waterColor: 0x26748c,
          roadColor: 0x484b4d,
          weather: 'clear',
        },
        globePos: { lon: -24, lat: 24 },
        rewardCredits: 120,
      },
      {
        key: 'easy:map2',
        difficulty: 'easy',
        slot: 'map2',
        order: 2,
        theater: 'hub',
        theaterLabel: 'River Valley',
        name: 'Timber Mill Crossing',
        region: 'Sector 02 · Pine Basin',
        description: 'River valley crossing flanked by dense pine timber perimeters.',
        baseMapId: 'river_crossing',
        theme: {
          name: 'Timber Mill Crossing',
          terrainNote: 'River Valley · Pine Perimeter',
          skyColor: 0x9dc7e2,
          fogColor: 0xaed0e4,
          fogDensity: 0.0085,
          groundColor: 0x4a703e,
          accentColor: 0x35532c,
          waterColor: 0x1c7fa8,
          roadColor: 0x5b4e3e,
          weather: 'clear',
        },
        globePos: { lon: -8, lat: 30 },
        rewardCredits: 150,
      },
      {
        key: 'easy:map3',
        difficulty: 'easy',
        slot: 'map3',
        order: 3,
        isCrossroads: true,
        theater: 'hub',
        theaterLabel: 'Crossroads Hub',
        name: 'Tri-State Rail Junction',
        region: 'Sector 03 · Freight Hub',
        description: 'Industrial rail town and freight yard opening the 3-Front Crossroads.',
        baseMapId: 'scrapyard_yard',
        theme: {
          name: 'Tri-State Rail Junction',
          terrainNote: 'Industrial Town · Freight Yard',
          skyColor: 0xb7b9b0,
          fogColor: 0xb5b7aa,
          fogDensity: 0.009,
          groundColor: 0x625e50,
          accentColor: 0x48453a,
          waterColor: 0x3b5863,
          roadColor: 0x3c3e40,
          weather: 'dust',
        },
        globePos: { lon: 8, lat: 26 },
        rewardCredits: 220,
        rewardMaterials: { iron_core: 1 },
      },
      {
        key: 'easy:front_a',
        difficulty: 'easy',
        slot: 'front_a',
        order: 4,
        theater: 'europe',
        theaterLabel: 'Front A · Europe',
        name: 'Adriatic Olive Hills',
        region: 'Balkan / Mediterranean Europe',
        description: 'Sun-bleached limestone cliffs overlooking a coastal stone village.',
        baseMapId: 'river_crossing',
        theme: {
          name: 'Adriatic Olive Hills',
          terrainNote: 'Limestone Cliffs · Coastal Village',
          skyColor: 0x8ec4eb,
          fogColor: 0xb7d9eb,
          fogDensity: 0.008,
          groundColor: 0x888f59,
          accentColor: 0x697044,
          waterColor: 0x1782b3,
          roadColor: 0xb5ac94,
          weather: 'clear',
        },
        globePos: { lon: 18, lat: 43 },
        rewardCredits: 280,
        rewardMaterials: { iron_core: 1 },
      },
      {
        key: 'easy:front_b',
        difficulty: 'easy',
        slot: 'front_b',
        order: 4,
        theater: 'asia',
        theaterLabel: 'Front B · Asia-Pacific',
        name: 'Mekong Rice Terraces',
        region: 'Southeast Asia',
        description: 'Flooded river delta terraces linked by narrow timber bridges.',
        baseMapId: 'river_crossing',
        theme: {
          name: 'Mekong Rice Terraces',
          terrainNote: 'Monsoon Delta · Bamboo Bridges',
          skyColor: 0x8ba8a2,
          fogColor: 0x9bb5ae,
          fogDensity: 0.0105,
          groundColor: 0x5d823b,
          accentColor: 0x3f5c28,
          waterColor: 0x4b7f6e,
          roadColor: 0x736345,
          weather: 'rain',
        },
        globePos: { lon: 105, lat: 14 },
        rewardCredits: 280,
        rewardMaterials: { recon_chip: 1 },
      },
      {
        key: 'easy:front_c',
        difficulty: 'easy',
        slot: 'front_c',
        order: 4,
        theater: 'heartland',
        theaterLabel: 'Front C · Heartland',
        name: 'Dustbowl Depot',
        region: 'Arid Heartland',
        description: 'Red-rock freight outpost carved through desert canyon corridors.',
        baseMapId: 'desert_outpost',
        theme: {
          name: 'Dustbowl Depot',
          terrainNote: 'Red-Rock Freight Outpost',
          skyColor: 0xe3ba88,
          fogColor: 0xd9ad7b,
          fogDensity: 0.0095,
          groundColor: 0xb87544,
          accentColor: 0x8c512b,
          waterColor: 0x346f80,
          roadColor: 0x5b4c3d,
          weather: 'dust',
        },
        globePos: { lon: -102, lat: 34 },
        rewardCredits: 280,
        rewardMaterials: { iron_core: 1 },
      },
    ],
  },

  intermediate: {
    id: 'intermediate',
    codename: 'OPERATION IRON TIDE',
    title: 'Rogue PMC Invasion',
    faction: 'Black-Market Mercenary Divisions',
    levelReq: 15,
    maxWaves: 24,
    startCash: 750,
    lore: 'Breakaway mercenary divisions backed by black-market armor have launched a coordinated coastal and urban offensive against Vanguard forward operating bases.',
    accentHex: '#d96963',
    threatRating: 'ELEVATED · BRAVO',
    allFrontsBonusCredits: 850,
    allFrontsBonusMaterials: { iron_core: 3, recon_chip: 2 },
    nodes: [
      {
        key: 'intermediate:map1',
        difficulty: 'intermediate',
        slot: 'map1',
        order: 1,
        theater: 'hub',
        theaterLabel: 'Coastal Entry',
        name: 'Harbor Pier 09',
        region: 'Sector 04 · Naval Docks',
        description: 'Reinforced naval docks ringed by cranes and container ship skylines.',
        baseMapId: 'harbor',
        theme: {
          name: 'Harbor Pier 09',
          terrainNote: 'Naval Docks · Container Skyline',
          skyColor: 0x6f8fa8,
          fogColor: 0x7c9cb5,
          fogDensity: 0.009,
          groundColor: 0x454e54,
          accentColor: 0x30373c,
          waterColor: 0x164a66,
          roadColor: 0x2d3338,
          weather: 'rain',
        },
        globePos: { lon: -14, lat: 38 },
        rewardCredits: 240,
      },
      {
        key: 'intermediate:map2',
        difficulty: 'intermediate',
        slot: 'map2',
        order: 2,
        theater: 'hub',
        theaterLabel: 'Urban Corridor',
        name: 'Highway Overpass',
        region: 'Sector 05 · Metro Core',
        description: 'Sunken urban freeway threading between high-rise office blocks.',
        baseMapId: 'scrapyard_yard',
        theme: {
          name: 'Highway Overpass',
          terrainNote: 'Sunken Freeway · High-Rise Blocks',
          skyColor: 0x7f8f9c,
          fogColor: 0x8796a3,
          fogDensity: 0.0095,
          groundColor: 0x4f5459,
          accentColor: 0x3a3e42,
          waterColor: 0x2d4e61,
          roadColor: 0x26292c,
          weather: 'clear',
        },
        globePos: { lon: 2, lat: 41 },
        rewardCredits: 290,
      },
      {
        key: 'intermediate:map3',
        difficulty: 'intermediate',
        slot: 'map3',
        order: 3,
        isCrossroads: true,
        theater: 'hub',
        theaterLabel: 'Crossroads Hub',
        name: 'Vanguard Airfield Alpha',
        region: 'Sector 06 · Forward Airbase',
        description: 'Runways, hangars, and fortified tarmac opening the 3-Front Crossroads.',
        baseMapId: 'military_base',
        theme: {
          name: 'Vanguard Airfield Alpha',
          terrainNote: 'Runways · Hangars · Mountains',
          skyColor: 0x99b1c2,
          fogColor: 0x9fb4c4,
          fogDensity: 0.0085,
          groundColor: 0x565f53,
          accentColor: 0x3b4238,
          waterColor: 0x28566d,
          roadColor: 0x2c3035,
          weather: 'clear',
        },
        globePos: { lon: 14, lat: 34 },
        rewardCredits: 360,
        rewardMaterials: { recon_chip: 1 },
      },
      {
        key: 'intermediate:front_a',
        difficulty: 'intermediate',
        slot: 'front_a',
        order: 4,
        theater: 'europe',
        theaterLabel: 'Front A · Europe',
        name: 'Rhine River Lock & Bridge',
        region: 'Central Europe · Rhine Valley',
        description: 'Industrial river barges moving beneath a fortified stone bridge.',
        baseMapId: 'river_crossing',
        theme: {
          name: 'Rhine River Lock & Bridge',
          terrainNote: 'River Barges · Stone Bridge',
          skyColor: 0x7d92a6,
          fogColor: 0x8da1b3,
          fogDensity: 0.0095,
          groundColor: 0x4b5c49,
          accentColor: 0x374435,
          waterColor: 0x285363,
          roadColor: 0x44474d,
          weather: 'rain',
        },
        globePos: { lon: 7, lat: 50 },
        rewardCredits: 460,
        rewardMaterials: { iron_core: 2 },
      },
      {
        key: 'intermediate:front_b',
        difficulty: 'intermediate',
        slot: 'front_b',
        order: 4,
        theater: 'asia',
        theaterLabel: 'Front B · Asia-Pacific',
        name: 'Neon Kowloon Container Port',
        region: 'East Asia · South China Sea',
        description: 'Dense cargo cranes and illuminated harbor towers under night haze.',
        baseMapId: 'harbor',
        theme: {
          name: 'Neon Kowloon Container Port',
          terrainNote: 'Cargo Cranes · Illuminated Towers',
          skyColor: 0x162436,
          fogColor: 0x1f3247,
          fogDensity: 0.011,
          groundColor: 0x2b343e,
          accentColor: 0x1d232b,
          waterColor: 0x0f3b54,
          roadColor: 0x20262e,
          weather: 'rain',
        },
        globePos: { lon: 114, lat: 22 },
        rewardCredits: 460,
        rewardMaterials: { recon_chip: 2 },
      },
      {
        key: 'intermediate:front_c',
        difficulty: 'intermediate',
        slot: 'front_c',
        order: 4,
        theater: 'heartland',
        theaterLabel: 'Front C · Heartland',
        name: 'Scorched Refinery',
        region: 'Arid Heartland · Basin Mesa',
        description: 'Pipeline maze threaded between cracked desert mesas and fuel tanks.',
        baseMapId: 'desert_insurgent_base',
        theme: {
          name: 'Scorched Refinery',
          terrainNote: 'Pipeline Maze · Desert Mesa',
          skyColor: 0xc98a55,
          fogColor: 0xb87a48,
          fogDensity: 0.01,
          groundColor: 0x9e633b,
          accentColor: 0x704224,
          waterColor: 0x3b484d,
          roadColor: 0x3f3630,
          weather: 'dust',
        },
        globePos: { lon: 48, lat: 29 },
        rewardCredits: 460,
        rewardMaterials: { iron_core: 2 },
      },
    ],
  },

  elite: {
    id: 'elite',
    codename: 'OPERATION BLACK VEIL',
    title: 'Syndicate Triumvirate',
    faction: 'Shadow-Funded Warlords',
    levelReq: 35,
    maxWaves: 30,
    startCash: 950,
    lore: 'Three shadow-funded warlords have pooled cybernetic infantry, stealth cloaking tech, and heavy artillery to breach Vanguard\'s continental defense grid.',
    accentHex: '#c2a670',
    threatRating: 'HIGH · CHARLIE',
    allFrontsBonusCredits: 1450,
    allFrontsBonusMaterials: { iron_core: 4, recon_chip: 3, mutagen_core: 1 },
    nodes: [
      {
        key: 'elite:map1',
        difficulty: 'elite',
        slot: 'map1',
        order: 1,
        theater: 'hub',
        theaterLabel: 'Hydro Sector',
        name: 'Blackout Dam',
        region: 'Sector 07 · Gorge Reservoir',
        description: 'Massive hydroelectric dam wedged between steep canyon cliffs.',
        baseMapId: 'river_crossing',
        theme: {
          name: 'Blackout Dam',
          terrainNote: 'Hydroelectric Dam · Steep Canyon',
          skyColor: 0x2f3b4a,
          fogColor: 0x384657,
          fogDensity: 0.0105,
          groundColor: 0x45494e,
          accentColor: 0x2e3136,
          waterColor: 0x164259,
          roadColor: 0x31363c,
          weather: 'rain',
        },
        globePos: { lon: -4, lat: 46 },
        rewardCredits: 420,
      },
      {
        key: 'elite:map2',
        difficulty: 'elite',
        slot: 'map2',
        order: 2,
        theater: 'hub',
        theaterLabel: 'Deep Bunker',
        name: 'Subterranean Vault Entrance',
        region: 'Sector 08 · Granite Massif',
        description: 'Terraced mountain blast walls guarding an underground command vault.',
        baseMapId: 'desert_insurgent_base',
        theme: {
          name: 'Subterranean Vault Entrance',
          terrainNote: 'Mountain Bunker · Blast Walls',
          skyColor: 0x3a4047,
          fogColor: 0x454b52,
          fogDensity: 0.0105,
          groundColor: 0x4f5255,
          accentColor: 0x36393c,
          waterColor: 0x2a4554,
          roadColor: 0x2d3033,
          weather: 'snow',
        },
        globePos: { lon: 14, lat: 47 },
        rewardCredits: 500,
      },
      {
        key: 'elite:map3',
        difficulty: 'elite',
        slot: 'map3',
        order: 3,
        isCrossroads: true,
        theater: 'hub',
        theaterLabel: 'Crossroads Hub',
        name: 'Meridian Relay Spire',
        region: 'Sector 09 · High-Altitude Array',
        description: 'High-altitude communications spire opening the 3-Front Crossroads.',
        baseMapId: 'military_base',
        theme: {
          name: 'Meridian Relay Spire',
          terrainNote: 'High-Altitude Comms Complex',
          skyColor: 0x425266,
          fogColor: 0x526478,
          fogDensity: 0.01,
          groundColor: 0x626b73,
          accentColor: 0x434a52,
          waterColor: 0x234c66,
          roadColor: 0x34383d,
          weather: 'snow',
        },
        globePos: { lon: 34, lat: 44 },
        rewardCredits: 620,
        rewardMaterials: { recon_chip: 2 },
      },
      {
        key: 'elite:front_a',
        difficulty: 'elite',
        slot: 'front_a',
        order: 4,
        theater: 'europe',
        theaterLabel: 'Front A · Europe',
        name: 'Alpine Viaduct Pass',
        region: 'Western Europe · Swiss/Austrian Alps',
        description: 'Snow-dusted granite peaks bridged by a steep railway trestle.',
        baseMapId: 'river_crossing',
        theme: {
          name: 'Alpine Viaduct Pass',
          terrainNote: 'Snowy Granite Peaks · Viaduct',
          skyColor: 0x8ea9c4,
          fogColor: 0xb7cde0,
          fogDensity: 0.01,
          groundColor: 0xbcc7cf,
          accentColor: 0x73828f,
          waterColor: 0x286785,
          roadColor: 0x4e5257,
          weather: 'snow',
        },
        globePos: { lon: 10, lat: 46 },
        rewardCredits: 760,
        rewardMaterials: { iron_core: 2, recon_chip: 1 },
      },
      {
        key: 'elite:front_b',
        difficulty: 'elite',
        slot: 'front_b',
        order: 4,
        theater: 'asia',
        theaterLabel: 'Front B · Asia-Pacific',
        name: 'Karakoram Monastery Ridge',
        region: 'Highland Asia · Himalayan Frontier',
        description: 'Wind-swept mountain switchbacks and cliffside stone watchtowers.',
        baseMapId: 'desert_insurgent_base',
        theme: {
          name: 'Karakoram Monastery Ridge',
          terrainNote: 'Mountain Switchbacks · Watchtowers',
          skyColor: 0x7f96ad,
          fogColor: 0x9db2c4,
          fogDensity: 0.0105,
          groundColor: 0x9c988f,
          accentColor: 0x6b675f,
          waterColor: 0x2d6478,
          roadColor: 0x5c554c,
          weather: 'snow',
        },
        globePos: { lon: 76, lat: 35 },
        rewardCredits: 760,
        rewardMaterials: { recon_chip: 2 },
      },
      {
        key: 'elite:front_c',
        difficulty: 'elite',
        slot: 'front_c',
        order: 4,
        theater: 'heartland',
        theaterLabel: 'Front C · Heartland',
        name: 'Ironfall Foundry',
        region: 'Ironfall Heartland · Smelter Valley',
        description: 'Industrial smelting complex threaded by glowing slag rivers.',
        baseMapId: 'the_detour',
        theme: {
          name: 'Ironfall Foundry',
          terrainNote: 'Smelting Complex · Slag Rivers',
          skyColor: 0x3b1f14,
          fogColor: 0x572a18,
          fogDensity: 0.011,
          groundColor: 0x3d2a22,
          accentColor: 0x261a15,
          waterColor: 0xd95f1e,
          roadColor: 0x2d2420,
          weather: 'ember',
        },
        globePos: { lon: 62, lat: 55 },
        rewardCredits: 760,
        rewardMaterials: { mutagen_core: 1, iron_core: 2 },
      },
    ],
  },

  expert: {
    id: 'expert',
    codename: 'OPERATION ZERO HOUR',
    title: 'Globex Coalition',
    faction: 'Rogue Global Superpower',
    levelReq: 55,
    maxWaves: 35,
    startCash: 950,
    lore: 'A rogue global superpower coalition deploys experimental war-mechs, heavy main battle tanks, and bio-engineered siege titans in an all-out assault on Vanguard Command.',
    accentHex: '#e0524c',
    threatRating: 'CRITICAL · DELTA',
    allFrontsBonusCredits: 2600,
    allFrontsBonusMaterials: { iron_core: 5, recon_chip: 4, mutagen_core: 3 },
    nodes: [
      {
        key: 'expert:map1',
        difficulty: 'expert',
        slot: 'map1',
        order: 1,
        theater: 'hub',
        theaterLabel: 'Citadel Perimeter',
        name: 'Sector Ironfall Citadel',
        region: 'Sector 10 · Command Bastion',
        description: 'Fortified megastructure flanked by twin artillery emplacements.',
        baseMapId: 'military_base',
        theme: {
          name: 'Sector Ironfall Citadel',
          terrainNote: 'Megastructure · Artillery Line',
          skyColor: 0x281e21,
          fogColor: 0x38282c,
          fogDensity: 0.0105,
          groundColor: 0x3d3839,
          accentColor: 0x292526,
          waterColor: 0x1e3847,
          roadColor: 0x242122,
          weather: 'ember',
        },
        globePos: { lon: -2, lat: 52 },
        rewardCredits: 720,
      },
      {
        key: 'expert:map2',
        difficulty: 'expert',
        slot: 'map2',
        order: 2,
        theater: 'hub',
        theaterLabel: 'Quarantine Belt',
        name: 'Project Mire Quarantine Zone',
        region: 'Sector 11 · Bio-Containment',
        description: 'Toxic swamp and collapsed containment walls amidst dead city ruins.',
        baseMapId: 'river_crossing',
        theme: {
          name: 'Project Mire Quarantine Zone',
          terrainNote: 'Toxic Swamp · Dead City Ruins',
          skyColor: 0x222e22,
          fogColor: 0x2d3f2a,
          fogDensity: 0.012,
          groundColor: 0x364028,
          accentColor: 0x252d1b,
          waterColor: 0x3c6932,
          roadColor: 0x2e2e29,
          weather: 'rain',
        },
        globePos: { lon: 18, lat: 55 },
        rewardCredits: 860,
        rewardMaterials: { mutagen_core: 1 },
      },
      {
        key: 'expert:map3',
        difficulty: 'expert',
        slot: 'map3',
        order: 3,
        isCrossroads: true,
        theater: 'hub',
        theaterLabel: 'Crossroads Hub',
        name: 'Orbital Launch Complex',
        region: 'Sector 12 · Coastal Spaceport',
        description: 'Rocket gantries along a rugged coastal range opening the 3-Front Crossroads.',
        baseMapId: 'harbor',
        theme: {
          name: 'Orbital Launch Complex',
          terrainNote: 'Rocket Gantries · Coastal Range',
          skyColor: 0x1c2838,
          fogColor: 0x2a3b4f,
          fogDensity: 0.01,
          groundColor: 0x424a54,
          accentColor: 0x2c323a,
          waterColor: 0x143e59,
          roadColor: 0x262c33,
          weather: 'clear',
        },
        globePos: { lon: -80, lat: 28 },
        rewardCredits: 1050,
        rewardMaterials: { recon_chip: 2, mutagen_core: 1 },
      },
      {
        key: 'expert:front_a',
        difficulty: 'expert',
        slot: 'front_a',
        order: 4,
        theater: 'europe',
        theaterLabel: 'Front A · Europe',
        name: 'North Sea Fjord Bastion',
        region: 'Northern Europe · Nordic Fjord',
        description: 'Steep glacial sea cliffs fortified with offshore naval gun batteries.',
        baseMapId: 'harbor',
        theme: {
          name: 'North Sea Fjord Bastion',
          terrainNote: 'Glacial Cliffs · Naval Batteries',
          skyColor: 0x4d6073,
          fogColor: 0x62778c,
          fogDensity: 0.011,
          groundColor: 0x7a8b99,
          accentColor: 0x4d5b66,
          waterColor: 0x13384d,
          roadColor: 0x353c42,
          weather: 'snow',
        },
        globePos: { lon: 6, lat: 62 },
        rewardCredits: 1250,
        rewardMaterials: { iron_core: 3, recon_chip: 2 },
      },
      {
        key: 'expert:front_b',
        difficulty: 'expert',
        slot: 'front_b',
        order: 4,
        theater: 'asia',
        theaterLabel: 'Front B · Asia-Pacific',
        name: 'Shinjuku Megacity Perimeter',
        region: 'Island Asia · Pacific Ring of Fire',
        description: 'Rain-slicked neon expressways braced along a fortified harbor seawall.',
        baseMapId: 'scrapyard_yard',
        theme: {
          name: 'Shinjuku Megacity Perimeter',
          terrainNote: 'Neon Expressways · Seawall Line',
          skyColor: 0x121926,
          fogColor: 0x1d273b,
          fogDensity: 0.0115,
          groundColor: 0x262c36,
          accentColor: 0x191d24,
          waterColor: 0x102f4d,
          roadColor: 0x1a1f28,
          weather: 'rain',
        },
        globePos: { lon: 139, lat: 36 },
        rewardCredits: 1250,
        rewardMaterials: { recon_chip: 3, mutagen_core: 1 },
      },
      {
        key: 'expert:front_c',
        difficulty: 'expert',
        slot: 'front_c',
        order: 4,
        theater: 'heartland',
        theaterLabel: 'Front C · Heartland',
        name: 'Obsidian Crater',
        region: 'Ironfall Heartland · Caldera Rim',
        description: 'Volcanic glass basin ringed by sunken orbital defense bunkers.',
        baseMapId: 'the_detour',
        theme: {
          name: 'Obsidian Crater',
          terrainNote: 'Volcanic Basin · Orbital Bunkers',
          skyColor: 0x29110d,
          fogColor: 0x451c12,
          fogDensity: 0.0115,
          groundColor: 0x241c1b,
          accentColor: 0x140f0e,
          waterColor: 0xc23e17,
          roadColor: 0x1e1817,
          weather: 'ember',
        },
        globePos: { lon: -116, lat: 42 },
        rewardCredits: 1250,
        rewardMaterials: { mutagen_core: 2, iron_core: 2 },
      },
    ],
  },
};

/** [map, sector name, credits, weather] per difficulty. Long fronts first, short spec-ops last. */
const SIDE_OPS: Record<DifficultyId, [MapId, string, number, CampaignWeather][]> = {
  easy: [
    ['mactan_strait', 'Island Causeways', 200, 'rain'],
    ['highway_tollbooth', 'Tollbooth Ambush', 150, 'clear'],
  ],
  intermediate: [
    ['gotthard_alpine', 'Alpine Switchbacks', 420, 'snow'],
    ['kowloon_labyrinth', 'Container Labyrinth', 420, 'rain'],
    ['subway_concourse', 'Station Concourse', 300, 'dust'],
  ],
  elite: [
    ['ironfall_gorge', 'Slag Gorge', 750, 'ember'],
    ['blacksite_cryo_dam', 'Cryo-Dam', 750, 'snow'],
    ['rooftop_helipad', 'Helipad Siege', 550, 'clear'],
  ],
  expert: [
    ['orbital_spaceport', 'Orbital Spaceport', 1300, 'clear'],
    ['reactor_core', 'Core Breach', 950, 'ember'],
  ],
};

export function getSideOps(diff: DifficultyId): CampaignMapNode[] {
  return SIDE_OPS[diff].map(([mapId, name, rewardCredits, weather]) => {
    const map = MAP_DEFINITIONS[mapId];
    return {
      key: `${diff}:${mapId}`,
      optional: true,
      difficulty: diff,
      slot: 'map1',
      order: 1,
      theater: 'hub',
      theaterLabel: 'Side Operation',
      name,
      region: map.name,
      description: map.terrainNote,
      baseMapId: mapId,
      theme: {
        name,
        terrainNote: map.terrainNote,
        skyColor: map.skyColor,
        fogColor: map.fogColor,
        fogDensity: map.fogDensity,
        groundColor: map.groundColor,
        accentColor: map.accentColor,
        waterColor: map.waterColor,
        roadColor: map.roadColor,
        weather,
      },
      globePos: { lon: 0, lat: 0 },
      rewardCredits,
    };
  });
}

export const CAMPAIGN_OPERATION_LIST: CampaignOperationDef[] = [
  CAMPAIGN_OPERATIONS.easy,
  CAMPAIGN_OPERATIONS.intermediate,
  CAMPAIGN_OPERATIONS.elite,
  CAMPAIGN_OPERATIONS.expert,
];

export const ALL_CAMPAIGN_NODES: CampaignMapNode[] = CAMPAIGN_OPERATION_LIST.flatMap((op) => [
  ...op.nodes,
  ...getSideOps(op.id),
]);

export function getCampaignNode(key: string): CampaignMapNode | undefined {
  return ALL_CAMPAIGN_NODES.find((n) => n.key === key);
}

export function isDifficultyUnlocked(diff: DifficultyId, accountLevel: number): boolean {
  return accountLevel >= CAMPAIGN_OPERATIONS[diff].levelReq;
}

export function isSandboxUnlocked(accountLevel: number): boolean {
  return accountLevel >= SANDBOX_LEVEL_REQ;
}

export function isCampaignNodeUnlocked(
  node: CampaignMapNode,
  completedKeys: readonly string[],
  accountLevel: number
): boolean {
  if (!isDifficultyUnlocked(node.difficulty, accountLevel)) return false;
  if (node.optional) return true;
  if (node.order === 1) return true;
  if (node.order === 2) return completedKeys.includes(`${node.difficulty}:map1`);
  if (node.order === 3) return completedKeys.includes(`${node.difficulty}:map2`);
  // Order 4 (3-Front Crossroads): unlocks after clearing Map 3 Crossroads Hub
  return completedKeys.includes(`${node.difficulty}:map3`);
}

export function isOperationComplete(diff: DifficultyId, completedKeys: readonly string[]): boolean {
  const op = CAMPAIGN_OPERATIONS[diff];
  return op.nodes.some((n) => n.order === 4 && completedKeys.includes(n.key));
}

export function isAllFrontsCleared(diff: DifficultyId, completedKeys: readonly string[]): boolean {
  const op = CAMPAIGN_OPERATIONS[diff];
  const fronts = op.nodes.filter((n) => n.order === 4);
  return fronts.length === 3 && fronts.every((n) => completedKeys.includes(n.key));
}

export function getCountFrontsCleared(diff: DifficultyId, completedKeys: readonly string[]): number {
  return CAMPAIGN_OPERATIONS[diff].nodes.filter((n) => n.order === 4 && completedKeys.includes(n.key)).length;
}

export function getForgeBlueprintProgress(
  materials: Record<FabricationMaterialId, number>,
  unlockedTowers: readonly TowerType[],
  target: 'cobalt_9' | 'headhunter' | 'vanguard_mech' | 'starbreaker',
  assembledParts?: Partial<Record<'cobalt_9' | 'headhunter' | 'vanguard_mech' | 'starbreaker', number>>
): number {
  if (unlockedTowers.includes(target)) return 1;
  const totalParts: Record<'cobalt_9' | 'headhunter' | 'vanguard_mech' | 'starbreaker', number> = {
    headhunter: 5,
    cobalt_9: 6,
    vanguard_mech: 6,
    starbreaker: 6,
  };
  const built = assembledParts?.[target] ?? 0;
  if (built > 0) {
    return Math.max(0, Math.min(1, built / totalParts[target]));
  }
  const reqs: Record<'cobalt_9' | 'headhunter' | 'vanguard_mech' | 'starbreaker', Partial<Record<FabricationMaterialId, number>>> = {
    headhunter: { iron_core: 5, tungsten_slag: 4, coolant_cell: 4, recon_chip: 4, optical_sensor: 3 },
    cobalt_9: { iron_core: 6, tungsten_slag: 5, mutagen_core: 4, arc_capacitor: 4, recon_chip: 5, quantum_relay: 3 },
    vanguard_mech: { iron_core: 10, servo_strut: 6, recon_chip: 6, warhead_casing: 5, mutagen_core: 5, quantum_relay: 4 },
    starbreaker: { iron_core: 8, optical_sensor: 4, tungsten_slag: 6, arc_capacitor: 5, quantum_relay: 4, mutagen_core: 4 },
  };
  const r = reqs[target];
  let total = 0;
  let have = 0;
  for (const [k, needed] of Object.entries(r) as [FabricationMaterialId, number][]) {
    total += needed;
    have += Math.min(needed, materials[k] ?? 0);
  }
  return Math.max(0, Math.min(0.95, have / Math.max(1, total)));
}
