import type { TowerType, UpgradeInfo } from './types';

export type AviationTowerType = 'helicopter_base' | 'gunship_runway' | 'jet_air_base';

export type AirNation = 'usa' | 'russia' | 'china' | 'europe';

export interface AirNationMeta {
  id: AirNation;
  label: string;
  short: string;
  accent: 'sky' | 'crimson' | 'amber' | 'emerald';
  colorHex: number;
  cssHex: string;
}

export const AIR_NATIONS: readonly AirNation[] = ['usa', 'russia', 'china', 'europe'];

export const AIR_NATION_META: Record<AirNation, AirNationMeta> = {
  usa: { id: 'usa', label: 'USA', short: 'US', accent: 'sky', colorHex: 0x48b8f0, cssHex: '#48b8f0' },
  russia: { id: 'russia', label: 'Russia', short: 'RU', accent: 'crimson', colorHex: 0xe05252, cssHex: '#e05252' },
  china: { id: 'china', label: 'China', short: 'CN', accent: 'amber', colorHex: 0xf0ad42, cssHex: '#f0ad42' },
  europe: { id: 'europe', label: 'Europe', short: 'EU', accent: 'emerald', colorHex: 0x52c788, cssHex: '#52c788' },
};

export const AVIATION_TOWER_TYPES: ReadonlySet<TowerType> = new Set<TowerType>([
  'helicopter_base',
  'gunship_runway',
  'jet_air_base',
]);

export function isAviationTowerType(type: TowerType): type is AviationTowerType {
  return AVIATION_TOWER_TYPES.has(type);
}

export type AircraftModelId =
  // Helicopters
  | 'uh1_huey'
  | 'ah1_cobra'
  | 'uh60_blackhawk'
  | 'ah64d_apache'
  | 'ah64e_apache'
  | 'mi24_hind'
  | 'mi28n_havoc'
  | 'ka52_alligator'
  | 'z9_haitun'
  | 'z19_whirlwind'
  | 'z10'
  | 'z10me_thunderbolt'
  | 'sa342_gazelle'
  | 'a129_mangusta'
  | 'tiger_had'
  | 'tiger_uht'
  // Gunships
  | 'ac47_spooky'
  | 'ac47d_twinpod'
  | 'ac130h_spectre'
  | 'ac130j_ghostrider'
  | 'an12bk_gunship'
  | 'il76_battery'
  | 'tu95_bear_g'
  | 'y8_gunship'
  | 'y9_gunship'
  | 'c295_persuader'
  | 'mc27j_praetorian'
  | 'a400m_atlas'
  // Jets
  | 'f4_phantom'
  | 'a10_thunderbolt'
  | 'f16_falcon'
  | 'f22_raptor'
  | 'b52_stratofortress'
  | 'b2_spirit'
  | 'mig21_fishbed'
  | 'mig29_fulcrum'
  | 'su34_fullback'
  | 'su57_felon'
  | 'q5_fantan'
  | 'j10_dragon'
  | 'jh7_leopard'
  | 'j20_dragon'
  | 'harrier_gr9'
  | 'panavia_tornado'
  | 'eurofighter_typhoon';

export interface AircraftSpec {
  id: AircraftModelId;
  name: string;
  short: string;
  category: 'helicopter' | 'gunship' | 'jet';
  nation: AirNation | 'starter';
  altitude: number;
  speed: number;
  sortieSec: number;
  rearmSec: number;
  patrolRadius: number;
  damage: number;
  fireRate: number;
  range: number;
  splash: number;
  hidden: boolean;
  fighter: boolean; // intercepts [Air] units near patrol zone
  reloadAura?: number; // minor ground unit reload bonus (Huey)
  traits: string[];
}

export const AIRCRAFT_SPECS: Record<AircraftModelId, AircraftSpec> = {
  // === HELICOPTERS (y: 5.0–6.5m | 18s sortie | hover-strafe circle) ===
  uh1_huey: {
    id: 'uh1_huey', name: 'UH-1 Huey', short: 'Huey', category: 'helicopter', nation: 'starter',
    altitude: 5.4, speed: 9.2, sortieSec: 18, rearmSec: 4.5, patrolRadius: 10,
    damage: 18, fireRate: 3.4, range: 11.5, splash: 0.9, hidden: false, fighter: false, reloadAura: 0.08,
    traits: ['DOOR-GUNS', 'ROCKETS', 'RELOAD+'],
  },
  ah1_cobra: {
    id: 'ah1_cobra', name: 'AH-1 Cobra', short: 'Cobra', category: 'helicopter', nation: 'usa',
    altitude: 5.7, speed: 11.4, sortieSec: 18, rearmSec: 4.8, patrolRadius: 11,
    damage: 34, fireRate: 3.2, range: 13.0, splash: 1.4, hidden: false, fighter: true,
    traits: ['AIR-INT', 'ROCKETS'],
  },
  uh60_blackhawk: {
    id: 'uh60_blackhawk', name: 'UH-60 Black Hawk', short: 'Black Hawk', category: 'helicopter', nation: 'usa',
    altitude: 5.9, speed: 11.8, sortieSec: 18, rearmSec: 5.0, patrolRadius: 11.5,
    damage: 54, fireRate: 4.2, range: 14.0, splash: 1.6, hidden: false, fighter: true, reloadAura: 0.12,
    traits: ['ESSS', 'MINIGUNS', 'RELOAD+'],
  },
  ah64d_apache: {
    id: 'ah64d_apache', name: 'AH-64D Apache', short: 'AH-64D', category: 'helicopter', nation: 'usa',
    altitude: 6.1, speed: 12.2, sortieSec: 18, rearmSec: 5.2, patrolRadius: 12.5,
    damage: 118, fireRate: 2.8, range: 15.5, splash: 2.6, hidden: false, fighter: true,
    traits: ['LONGBOW', 'HELLFIRE'],
  },
  ah64e_apache: {
    id: 'ah64e_apache', name: 'AH-64E Apache Guardian', short: 'AH-64E', category: 'helicopter', nation: 'usa',
    altitude: 6.3, speed: 13.0, sortieSec: 18, rearmSec: 5.0, patrolRadius: 13.5,
    damage: 185, fireRate: 3.4, range: 17.5, splash: 3.1, hidden: true, fighter: true,
    traits: ['HIDDEN', 'LONGBOW', 'HELLFIRE'],
  },
  mi24_hind: {
    id: 'mi24_hind', name: 'Mi-24 Hind', short: 'Hind', category: 'helicopter', nation: 'russia',
    altitude: 5.8, speed: 11.0, sortieSec: 18, rearmSec: 5.2, patrolRadius: 11.5,
    damage: 62, fireRate: 3.0, range: 13.8, splash: 2.4, hidden: false, fighter: false,
    traits: ['HEAVY', 'ROCKET PODS'],
  },
  mi28n_havoc: {
    id: 'mi28n_havoc', name: 'Mi-28N Havoc', short: 'Havoc', category: 'helicopter', nation: 'russia',
    altitude: 6.0, speed: 11.8, sortieSec: 18, rearmSec: 5.2, patrolRadius: 12.5,
    damage: 132, fireRate: 2.9, range: 15.5, splash: 2.8, hidden: false, fighter: true,
    traits: ['30MM', 'ATGM'],
  },
  ka52_alligator: {
    id: 'ka52_alligator', name: 'Ka-52 Alligator', short: 'Ka-52', category: 'helicopter', nation: 'russia',
    altitude: 6.3, speed: 12.8, sortieSec: 18, rearmSec: 5.0, patrolRadius: 13.5,
    damage: 196, fireRate: 3.3, range: 17.2, splash: 3.4, hidden: false, fighter: true,
    traits: ['COAXIAL', '6-PYLON'],
  },
  z9_haitun: {
    id: 'z9_haitun', name: 'Z-9 Haitun', short: 'Z-9', category: 'helicopter', nation: 'china',
    altitude: 5.6, speed: 11.8, sortieSec: 18, rearmSec: 4.6, patrolRadius: 11,
    damage: 38, fireRate: 3.8, range: 13.2, splash: 1.1, hidden: false, fighter: true,
    traits: ['AIR-INT', 'FENESTRON'],
  },
  z19_whirlwind: {
    id: 'z19_whirlwind', name: 'Z-19 Black Whirlwind', short: 'Z-19', category: 'helicopter', nation: 'china',
    altitude: 5.9, speed: 12.6, sortieSec: 18, rearmSec: 4.8, patrolRadius: 12,
    damage: 64, fireRate: 3.8, range: 14.8, splash: 1.6, hidden: true, fighter: true,
    traits: ['HIDDEN', 'RECON EO', 'AIR-INT'],
  },
  z10: {
    id: 'z10', name: 'Z-10', short: 'Z-10', category: 'helicopter', nation: 'china',
    altitude: 6.1, speed: 12.4, sortieSec: 18, rearmSec: 5.0, patrolRadius: 12.5,
    damage: 124, fireRate: 3.2, range: 15.8, splash: 2.3, hidden: false, fighter: true,
    traits: ['STEALTH', 'ATGM'],
  },
  z10me_thunderbolt: {
    id: 'z10me_thunderbolt', name: 'Z-10ME Fierce Thunderbolt', short: 'Z-10ME', category: 'helicopter', nation: 'china',
    altitude: 6.4, speed: 13.2, sortieSec: 18, rearmSec: 4.8, patrolRadius: 13.5,
    damage: 182, fireRate: 3.6, range: 17.4, splash: 2.9, hidden: true, fighter: true,
    traits: ['HIDDEN', 'STEALTH', '4-PYLON'],
  },
  sa342_gazelle: {
    id: 'sa342_gazelle', name: 'SA 342 Gazelle', short: 'Gazelle', category: 'helicopter', nation: 'europe',
    altitude: 5.5, speed: 12.0, sortieSec: 18, rearmSec: 4.5, patrolRadius: 10.5,
    damage: 36, fireRate: 3.6, range: 12.8, splash: 1.2, hidden: false, fighter: false,
    traits: ['AGILE', 'ATGM'],
  },
  a129_mangusta: {
    id: 'a129_mangusta', name: 'A129 Mangusta', short: 'Mangusta', category: 'helicopter', nation: 'europe',
    altitude: 5.9, speed: 12.4, sortieSec: 18, rearmSec: 4.8, patrolRadius: 11.8,
    damage: 66, fireRate: 4.0, range: 14.5, splash: 1.8, hidden: false, fighter: true,
    traits: ['GATLING', 'AIR-INT'],
  },
  tiger_had: {
    id: 'tiger_had', name: 'Tiger HAD', short: 'Tiger HAD', category: 'helicopter', nation: 'europe',
    altitude: 6.1, speed: 12.6, sortieSec: 18, rearmSec: 5.0, patrolRadius: 12.5,
    damage: 128, fireRate: 3.2, range: 16.0, splash: 2.5, hidden: false, fighter: true,
    traits: ['OSIRIS', 'SPIKE'],
  },
  tiger_uht: {
    id: 'tiger_uht', name: 'Eurocopter Tiger UHT', short: 'Tiger UHT', category: 'helicopter', nation: 'europe',
    altitude: 6.3, speed: 13.0, sortieSec: 18, rearmSec: 4.8, patrolRadius: 13.5,
    damage: 186, fireRate: 3.5, range: 17.8, splash: 3.0, hidden: true, fighter: true,
    traits: ['HIDDEN', 'OSIRIS', 'PARS-3'],
  },

  // === GUNSHIPS (y: 10.5–12.5m | 25s sortie | banking pylon orbit) ===
  ac47_spooky: {
    id: 'ac47_spooky', name: 'AC-47 Spooky', short: 'Spooky', category: 'gunship', nation: 'starter',
    altitude: 10.8, speed: 10.5, sortieSec: 25, rearmSec: 5.5, patrolRadius: 9,
    damage: 24, fireRate: 5.6, range: 18.0, splash: 0.7, hidden: false, fighter: false,
    traits: ['MINIGUN x3', 'PYLON'],
  },
  ac47d_twinpod: {
    id: 'ac47d_twinpod', name: 'AC-47D Twin-Pod', short: 'AC-47D', category: 'gunship', nation: 'usa',
    altitude: 11.0, speed: 10.8, sortieSec: 25, rearmSec: 5.5, patrolRadius: 9.2,
    damage: 42, fireRate: 6.2, range: 19.0, splash: 1.0, hidden: false, fighter: false,
    traits: ['TWIN-POD', 'FLARES'],
  },
  ac130h_spectre: {
    id: 'ac130h_spectre', name: 'AC-130H Spectre', short: 'Spectre', category: 'gunship', nation: 'usa',
    altitude: 11.6, speed: 10.2, sortieSec: 25, rearmSec: 6.0, patrolRadius: 9.5,
    damage: 138, fireRate: 2.6, range: 21.5, splash: 3.4, hidden: false, fighter: false,
    traits: ['40MM', '105MM'],
  },
  ac130j_ghostrider: {
    id: 'ac130j_ghostrider', name: 'AC-130J Ghostrider', short: 'Ghostrider', category: 'gunship', nation: 'usa',
    altitude: 12.2, speed: 10.8, sortieSec: 25, rearmSec: 6.2, patrolRadius: 9.8,
    damage: 285, fireRate: 2.8, range: 24.5, splash: 4.5, hidden: true, fighter: false,
    traits: ['HIDDEN', '30MM', '105MM'],
  },
  an12bk_gunship: {
    id: 'an12bk_gunship', name: 'An-12BK Gunship', short: 'An-12BK', category: 'gunship', nation: 'russia',
    altitude: 11.4, speed: 10.0, sortieSec: 25, rearmSec: 5.8, patrolRadius: 9.4,
    damage: 112, fireRate: 3.2, range: 20.5, splash: 2.9, hidden: false, fighter: false,
    traits: ['TAIL-23MM', 'BARRAGE'],
  },
  il76_battery: {
    id: 'il76_battery', name: 'Il-76 Aerial Battery', short: 'Il-76', category: 'gunship', nation: 'russia',
    altitude: 12.0, speed: 10.4, sortieSec: 25, rearmSec: 6.2, patrolRadius: 9.8,
    damage: 218, fireRate: 2.6, range: 23.0, splash: 4.0, hidden: false, fighter: false,
    traits: ['SPONSONS', 'HEAVY'],
  },
  tu95_bear_g: {
    id: 'tu95_bear_g', name: 'Tu-95 Bear-G', short: 'Tu-95', category: 'gunship', nation: 'russia',
    altitude: 12.4, speed: 11.2, sortieSec: 25, rearmSec: 6.4, patrolRadius: 10.0,
    damage: 325, fireRate: 2.4, range: 25.5, splash: 5.2, hidden: false, fighter: false,
    traits: ['CONTRA-PROP', 'BARBETTE'],
  },
  y8_gunship: {
    id: 'y8_gunship', name: 'Y-8 Tactical Gunship', short: 'Y-8', category: 'gunship', nation: 'china',
    altitude: 11.4, speed: 10.4, sortieSec: 25, rearmSec: 5.6, patrolRadius: 9.2,
    damage: 108, fireRate: 3.5, range: 20.5, splash: 2.5, hidden: false, fighter: false,
    traits: ['37MM', 'EO TURRET'],
  },
  y9_gunship: {
    id: 'y9_gunship', name: 'Y-9 Heavy Gunship', short: 'Y-9', category: 'gunship', nation: 'china',
    altitude: 12.2, speed: 11.0, sortieSec: 25, rearmSec: 6.0, patrolRadius: 9.6,
    damage: 292, fireRate: 3.0, range: 24.5, splash: 4.2, hidden: true, fighter: false,
    traits: ['HIDDEN', '6-SCIMITAR', '37MM'],
  },
  c295_persuader: {
    id: 'c295_persuader', name: 'C-295 Persuader', short: 'C-295', category: 'gunship', nation: 'europe',
    altitude: 11.2, speed: 10.8, sortieSec: 25, rearmSec: 5.4, patrolRadius: 9.0,
    damage: 78, fireRate: 3.8, range: 19.5, splash: 1.9, hidden: false, fighter: false,
    traits: ['FLIR', 'AUTOCANNON'],
  },
  mc27j_praetorian: {
    id: 'mc27j_praetorian', name: 'MC-27J Praetorian', short: 'MC-27J', category: 'gunship', nation: 'europe',
    altitude: 11.5, speed: 11.0, sortieSec: 25, rearmSec: 5.6, patrolRadius: 9.2,
    damage: 132, fireRate: 3.4, range: 21.5, splash: 2.8, hidden: true, fighter: false,
    traits: ['HIDDEN', '30MM PALLET'],
  },
  a400m_atlas: {
    id: 'a400m_atlas', name: 'A400M Atlas Gunship', short: 'A400M', category: 'gunship', nation: 'europe',
    altitude: 12.3, speed: 11.4, sortieSec: 25, rearmSec: 6.2, patrolRadius: 10.0,
    damage: 305, fireRate: 3.0, range: 25.0, splash: 4.6, hidden: true, fighter: false,
    traits: ['HIDDEN', '8-SCIMITAR', 'MULTI-TURRET'],
  },

  // === JETS (y: 14.0–16.5m | supersonic figure-8 CAP | 2–4 passes) ===
  f4_phantom: {
    id: 'f4_phantom', name: 'F-4 Phantom II', short: 'F-4', category: 'jet', nation: 'starter',
    altitude: 14.4, speed: 24.0, sortieSec: 12, rearmSec: 5.5, patrolRadius: 12.5,
    damage: 95, fireRate: 2.4, range: 20.0, splash: 3.0, hidden: false, fighter: false,
    traits: ['NAPALM', '20MM'],
  },
  a10_thunderbolt: {
    id: 'a10_thunderbolt', name: 'A-10 Thunderbolt II', short: 'A-10', category: 'jet', nation: 'usa',
    altitude: 14.2, speed: 20.5, sortieSec: 14, rearmSec: 5.6, patrolRadius: 12.0,
    damage: 145, fireRate: 5.2, range: 20.5, splash: 2.6, hidden: false, fighter: false,
    traits: ['GAU-8', 'ARMOR-PIERCE'],
  },
  f16_falcon: {
    id: 'f16_falcon', name: 'F-16 Fighting Falcon', short: 'F-16', category: 'jet', nation: 'usa',
    altitude: 14.8, speed: 27.5, sortieSec: 14, rearmSec: 5.5, patrolRadius: 13.0,
    damage: 185, fireRate: 3.4, range: 22.0, splash: 2.8, hidden: false, fighter: true,
    traits: ['AIR-INT', 'PRECISION'],
  },
  f22_raptor: {
    id: 'f22_raptor', name: 'F-22 Raptor', short: 'F-22', category: 'jet', nation: 'usa',
    altitude: 15.8, speed: 32.0, sortieSec: 15, rearmSec: 6.0, patrolRadius: 13.5,
    damage: 340, fireRate: 3.2, range: 24.0, splash: 3.2, hidden: true, fighter: true,
    traits: ['HIDDEN', 'STEALTH', 'AIR-INT'],
  },
  b52_stratofortress: {
    id: 'b52_stratofortress', name: 'B-52 Stratofortress', short: 'B-52', category: 'jet', nation: 'usa',
    altitude: 16.0, speed: 19.0, sortieSec: 16, rearmSec: 6.5, patrolRadius: 14.0,
    damage: 420, fireRate: 1.6, range: 26.0, splash: 6.2, hidden: false, fighter: false,
    traits: ['8-ENGINE', 'CARPET'],
  },
  b2_spirit: {
    id: 'b2_spirit', name: 'B-2 Spirit', short: 'B-2', category: 'jet', nation: 'usa',
    altitude: 16.4, speed: 23.0, sortieSec: 16, rearmSec: 6.5, patrolRadius: 14.0,
    damage: 580, fireRate: 1.7, range: 27.5, splash: 7.0, hidden: true, fighter: false,
    traits: ['HIDDEN', 'FLYING-WING', 'BUNKER'],
  },
  mig21_fishbed: {
    id: 'mig21_fishbed', name: 'MiG-21 Fishbed', short: 'MiG-21', category: 'jet', nation: 'russia',
    altitude: 14.6, speed: 26.0, sortieSec: 13, rearmSec: 5.5, patrolRadius: 12.5,
    damage: 132, fireRate: 3.0, range: 20.5, splash: 2.4, hidden: false, fighter: true,
    traits: ['INTERCEPT'],
  },
  mig29_fulcrum: {
    id: 'mig29_fulcrum', name: 'MiG-29 Fulcrum', short: 'MiG-29', category: 'jet', nation: 'russia',
    altitude: 15.0, speed: 28.5, sortieSec: 14, rearmSec: 5.6, patrolRadius: 13.0,
    damage: 192, fireRate: 3.3, range: 22.5, splash: 2.9, hidden: false, fighter: true,
    traits: ['AIR-INT', 'R-73'],
  },
  su34_fullback: {
    id: 'su34_fullback', name: 'Su-34 Fullback', short: 'Su-34', category: 'jet', nation: 'russia',
    altitude: 15.4, speed: 26.5, sortieSec: 15, rearmSec: 6.0, patrolRadius: 13.5,
    damage: 330, fireRate: 2.4, range: 24.5, splash: 4.8, hidden: false, fighter: false,
    traits: ['DUCKBILL', 'HEAVY BOMB'],
  },
  su57_felon: {
    id: 'su57_felon', name: 'Su-57 Felon', short: 'Su-57', category: 'jet', nation: 'russia',
    altitude: 16.2, speed: 32.5, sortieSec: 15, rearmSec: 6.0, patrolRadius: 14.0,
    damage: 510, fireRate: 3.1, range: 26.5, splash: 4.4, hidden: true, fighter: true,
    traits: ['HIDDEN', 'STEALTH', 'AIR-INT'],
  },
  q5_fantan: {
    id: 'q5_fantan', name: 'Q-5 Fantan', short: 'Q-5', category: 'jet', nation: 'china',
    altitude: 14.4, speed: 25.0, sortieSec: 13, rearmSec: 5.4, patrolRadius: 12.2,
    damage: 138, fireRate: 3.2, range: 20.0, splash: 2.6, hidden: false, fighter: false,
    traits: ['GROUND-ATK'],
  },
  j10_dragon: {
    id: 'j10_dragon', name: 'J-10 Vigorous Dragon', short: 'J-10', category: 'jet', nation: 'china',
    altitude: 15.0, speed: 28.0, sortieSec: 14, rearmSec: 5.5, patrolRadius: 13.0,
    damage: 188, fireRate: 3.5, range: 22.2, splash: 2.6, hidden: false, fighter: true,
    traits: ['CANARD', 'AIR-INT'],
  },
  jh7_leopard: {
    id: 'jh7_leopard', name: 'JH-7 Flying Leopard', short: 'JH-7', category: 'jet', nation: 'china',
    altitude: 15.4, speed: 26.5, sortieSec: 15, rearmSec: 5.8, patrolRadius: 13.5,
    damage: 320, fireRate: 2.6, range: 24.0, splash: 4.4, hidden: false, fighter: false,
    traits: ['STRIKE', 'ANTI-SHIP'],
  },
  j20_dragon: {
    id: 'j20_dragon', name: 'J-20 Mighty Dragon', short: 'J-20', category: 'jet', nation: 'china',
    altitude: 16.3, speed: 32.8, sortieSec: 15, rearmSec: 6.0, patrolRadius: 14.0,
    damage: 520, fireRate: 3.2, range: 27.0, splash: 4.2, hidden: true, fighter: true,
    traits: ['HIDDEN', 'CANARD', 'STEALTH'],
  },
  harrier_gr9: {
    id: 'harrier_gr9', name: 'Harrier GR9', short: 'Harrier', category: 'jet', nation: 'europe',
    altitude: 14.2, speed: 23.5, sortieSec: 14, rearmSec: 5.2, patrolRadius: 12.0,
    damage: 140, fireRate: 3.4, range: 20.5, splash: 2.7, hidden: false, fighter: false,
    traits: ['VTOL', 'VECTOR'],
  },
  panavia_tornado: {
    id: 'panavia_tornado', name: 'Panavia Tornado', short: 'Tornado', category: 'jet', nation: 'europe',
    altitude: 15.0, speed: 27.8, sortieSec: 14, rearmSec: 5.6, patrolRadius: 13.0,
    damage: 196, fireRate: 3.0, range: 23.0, splash: 3.5, hidden: false, fighter: false,
    traits: ['SWING-WING', 'STRIKE'],
  },
  eurofighter_typhoon: {
    id: 'eurofighter_typhoon', name: 'Eurofighter Typhoon', short: 'Typhoon', category: 'jet', nation: 'europe',
    altitude: 16.1, speed: 32.2, sortieSec: 15, rearmSec: 5.8, patrolRadius: 14.0,
    damage: 505, fireRate: 3.4, range: 26.8, splash: 3.8, hidden: true, fighter: true,
    traits: ['HIDDEN', 'CANARD', 'AIR-INT'],
  },
};

export interface AviationNationSummary {
  slot2Summary: Record<AirNation, string>;
  slot3Summary: Record<AirNation, string>;
}

export const AVIATION_NATION_SUMMARIES: Record<AviationTowerType, AviationNationSummary> = {
  helicopter_base: {
    slot2Summary: {
      usa: 'AH-1 Cobra → UH-60',
      russia: 'Mi-24 Hind',
      china: 'Z-9 → Z-19 (+HID)',
      europe: 'Gazelle → Mangusta',
    },
    slot3Summary: {
      usa: 'AH-64D → AH-64E (+HID)',
      russia: 'Mi-28N → Ka-52',
      china: 'Z-10 → Z-10ME (+HID)',
      europe: 'Tiger HAD → UHT (+HID)',
    },
  },
  gunship_runway: {
    slot2Summary: {
      usa: 'AC-47D → AC-130H',
      russia: 'An-12BK Gunship',
      china: 'Y-8 Tactical',
      europe: 'C-295 → MC-27J (+HID)',
    },
    slot3Summary: {
      usa: 'AC-130J Ghostrider',
      russia: 'Il-76 → Tu-95 Bear-G',
      china: 'Y-9 Heavy Gunship',
      europe: 'A400M Atlas Gunship',
    },
  },
  jet_air_base: {
    slot2Summary: {
      usa: 'A-10 → F-16 Falcon',
      russia: 'MiG-21 → MiG-29',
      china: 'Q-5 → J-10 Dragon',
      europe: 'Harrier → Tornado',
    },
    slot3Summary: {
      usa: 'F-22 → B-52 → B-2 (+HID)',
      russia: 'Su-34 → Su-57 Felon',
      china: 'JH-7 → J-20 (+HID)',
      europe: 'Eurofighter Typhoon',
    },
  },
};

/** 10 linear upgrade steps (Lv. 0 -> Lv. 10). Slot 2 picks at 0->1; Slot 3 picks at 5->6. */
export const HELICOPTER_BASE_UPGRADES: UpgradeInfo[] = [
  { name: 'Slot 2 Airframe', cost: 1450, summary: 'Deploy Slot 2 Attack Helicopter (pick nation: USA / Russia / China / Europe)', deltas: '+Slot 2 · Nation Pick' },
  { name: 'Avionics Package', cost: 2100, summary: 'Boosts sortie fire rate & rocket velocity across active wing', deltas: '+DMG · +ROF' },
  { name: 'Rotor Uprate', cost: 2950, summary: 'Promotes Slot 2 airframe (AH-1→UH-60, Z-9→Z-19 +HID, Gazelle→Mangusta)', deltas: '+Promotion · +Range' },
  { name: 'Countermeasures', cost: 4200, summary: 'Cuts RTB rearm time & expands patrol radius', deltas: '-Rearm · +Patrol' },
  { name: 'Wing Readiness', cost: 5800, summary: 'Maxes Slot 2 airframe sortie firepower & splash', deltas: '+Splash · +DMG' },
  { name: 'Slot 3 Heavy Gunship', cost: 8500, summary: 'Deploy Slot 3 Heavy Gunship (pick nation: USA / Russia / China / Europe)', deltas: '+Slot 3 · Nation Pick' },
  { name: 'Millimetric Radar', cost: 11200, summary: 'Adds sensor lock range & air-to-air intercept precision', deltas: '+Range · +Air' },
  { name: 'Guardian Refit', cost: 14800, summary: 'Promotes Slot 3 (AH-64D→E, Mi-28N→Ka-52, Z-10→ME, Tiger HAD→UHT)', deltas: '+Promotion · +HID' },
  { name: 'Hardpoint Overhaul', cost: 19500, summary: 'Heavy ordnance loadouts increase splash & per-pass bursts', deltas: '+Splash · +DMG' },
  { name: 'Ace Air Wing', cost: 26000, summary: 'Apex rotary-wing readiness: maximum damage, ROF & rapid turnaround', deltas: 'MAX · +Apex Wing' },
];

export const GUNSHIP_RUNWAY_UPGRADES: UpgradeInfo[] = [
  { name: 'Slot 2 Gunship', cost: 2200, summary: 'Deploy Slot 2 Pylon Gunship (pick nation: USA / Russia / China / Europe)', deltas: '+Slot 2 · Nation Pick' },
  { name: 'Gyro Stabilizers', cost: 3100, summary: 'Tightens banking orbit fire accuracy & port cannon ROF', deltas: '+DMG · +ROF' },
  { name: 'Heavy Pylon Refit', cost: 4400, summary: 'Promotes Slot 2 (AC-47D→AC-130H, C-295→MC-27J +HID)', deltas: '+Promotion · +Caliber' },
  { name: 'Thermal Fire Control', cost: 6200, summary: 'Extends pylon fire envelope & reduces RTB turnaround', deltas: '-Rearm · +Range' },
  { name: 'Night Stalker Crew', cost: 8400, summary: 'Heavy cannon salvo burst boost across Slots 1 & 2', deltas: '+Splash · +DMG' },
  { name: 'Slot 3 Flying Fortress', cost: 12000, summary: 'Deploy Slot 3 Strategic Gunship (pick nation: USA / Russia / China / Europe)', deltas: '+Slot 3 · Nation Pick' },
  { name: 'Aerial Artillery Deck', cost: 15800, summary: 'Expands splash radius & armor penetration across wing', deltas: '+Splash · +AP' },
  { name: 'Strategic Refit', cost: 21000, summary: 'Promotes Slot 3 (Il-76→Tu-95 Bear-G, unlocks top heavy guns)', deltas: '+Promotion · +HID' },
  { name: 'Sustained Orbit Tank', cost: 27500, summary: 'Longer pylon loiter time & accelerated ordnance loading', deltas: '+Sortie · -Rearm' },
  { name: 'Sky Dreadnought', cost: 36000, summary: 'Peak aerial battery saturation across all 3 orbiting gunships', deltas: 'MAX · +Apex Battery' },
];

export const JET_AIR_BASE_UPGRADES: UpgradeInfo[] = [
  { name: 'Slot 2 Fighter-Bomber', cost: 3200, summary: 'Deploy Slot 2 Supersonic Jet (pick nation: USA / Russia / China / Europe)', deltas: '+Slot 2 · Nation Pick' },
  { name: 'Afterburner Stage II', cost: 4400, summary: 'Faster CAP sweep speed & tighter attack-run turnaround', deltas: '+Speed · +ROF' },
  { name: 'Airframe Promotion', cost: 6200, summary: 'Promotes Slot 2 (A-10→F-16, MiG-21→29, Q-5→J-10, Harrier→Tornado)', deltas: '+Promotion · +Air' },
  { name: 'Smart Munitions', cost: 8800, summary: 'Precision-guided payloads expand pass splash & damage', deltas: '+Splash · +DMG' },
  { name: 'CAP Surge', cost: 12200, summary: 'Extra attack pass per sortie across active squadron', deltas: '+Pass · -Rearm' },
  { name: 'Slot 3 Apex Squadron', cost: 16800, summary: 'Deploy Slot 3 5th-Gen / Heavy Bomber (pick nation: USA / Russia / China / Europe)', deltas: '+Slot 3 · Nation Pick' },
  { name: 'Stealth Coatings', cost: 22500, summary: 'Adds high-altitude sensor range & interception aggression', deltas: '+Range · +Air' },
  { name: '5th-Gen Promotion', cost: 29500, summary: 'Promotes Slot 3 (F-22→B-52, Su-34→Su-57, JH-7→J-20 +HID)', deltas: '+Promotion · +Stealth' },
  { name: 'Strategic Payload', cost: 38500, summary: 'Promotes USA Slot 3 → B-2 Spirit flying wing + massive wing splash', deltas: '+B-2 / +Splash' },
  { name: 'Air Supremacy Wing', cost: 49000, summary: 'Apex supersonic air wing: maximum strike power & instant rearm', deltas: 'MAX · +Apex Wing' },
];

export function resolveAviationSlotModels(
  type: AviationTowerType,
  level: number,
  slot2Nation: AirNation | null,
  slot3Nation: AirNation | null
): Array<{ slot: 1 | 2 | 3; modelId: AircraftModelId; nation: AirNation | 'starter' }> {
  const out: Array<{ slot: 1 | 2 | 3; modelId: AircraftModelId; nation: AirNation | 'starter' }> = [];

  if (type === 'helicopter_base') {
    out.push({ slot: 1, modelId: 'uh1_huey', nation: 'starter' });
    if (level >= 1) {
      const n2: AirNation = slot2Nation ?? 'usa';
      const promo = level >= 3;
      const m2: AircraftModelId =
        n2 === 'usa' ? (promo ? 'uh60_blackhawk' : 'ah1_cobra')
        : n2 === 'russia' ? 'mi24_hind'
        : n2 === 'china' ? (promo ? 'z19_whirlwind' : 'z9_haitun')
        : promo ? 'a129_mangusta' : 'sa342_gazelle';
      out.push({ slot: 2, modelId: m2, nation: n2 });
    }
    if (level >= 6) {
      const n3: AirNation = slot3Nation ?? 'usa';
      const promo = level >= 8;
      const m3: AircraftModelId =
        n3 === 'usa' ? (promo ? 'ah64e_apache' : 'ah64d_apache')
        : n3 === 'russia' ? (promo ? 'ka52_alligator' : 'mi28n_havoc')
        : n3 === 'china' ? (promo ? 'z10me_thunderbolt' : 'z10')
        : promo ? 'tiger_uht' : 'tiger_had';
      out.push({ slot: 3, modelId: m3, nation: n3 });
    }
  } else if (type === 'gunship_runway') {
    out.push({ slot: 1, modelId: 'ac47_spooky', nation: 'starter' });
    if (level >= 1) {
      const n2: AirNation = slot2Nation ?? 'usa';
      const promo = level >= 3;
      const m2: AircraftModelId =
        n2 === 'usa' ? (promo ? 'ac130h_spectre' : 'ac47d_twinpod')
        : n2 === 'russia' ? 'an12bk_gunship'
        : n2 === 'china' ? 'y8_gunship'
        : promo ? 'mc27j_praetorian' : 'c295_persuader';
      out.push({ slot: 2, modelId: m2, nation: n2 });
    }
    if (level >= 6) {
      const n3: AirNation = slot3Nation ?? 'usa';
      const promo = level >= 8;
      const m3: AircraftModelId =
        n3 === 'usa' ? 'ac130j_ghostrider'
        : n3 === 'russia' ? (promo ? 'tu95_bear_g' : 'il76_battery')
        : n3 === 'china' ? 'y9_gunship'
        : 'a400m_atlas';
      out.push({ slot: 3, modelId: m3, nation: n3 });
    }
  } else {
    out.push({ slot: 1, modelId: 'f4_phantom', nation: 'starter' });
    if (level >= 1) {
      const n2: AirNation = slot2Nation ?? 'usa';
      const promo = level >= 3;
      const m2: AircraftModelId =
        n2 === 'usa' ? (promo ? 'f16_falcon' : 'a10_thunderbolt')
        : n2 === 'russia' ? (promo ? 'mig29_fulcrum' : 'mig21_fishbed')
        : n2 === 'china' ? (promo ? 'j10_dragon' : 'q5_fantan')
        : promo ? 'panavia_tornado' : 'harrier_gr9';
      out.push({ slot: 2, modelId: m2, nation: n2 });
    }
    if (level >= 6) {
      const n3: AirNation = slot3Nation ?? 'usa';
      const m3: AircraftModelId =
        n3 === 'usa'
          ? level >= 9
            ? 'b2_spirit'
            : level >= 8
            ? 'b52_stratofortress'
            : 'f22_raptor'
          : n3 === 'russia'
          ? level >= 8
            ? 'su57_felon'
            : 'su34_fullback'
          : n3 === 'china'
          ? level >= 8
            ? 'j20_dragon'
            : 'jh7_leopard'
          : 'eurofighter_typhoon';
      out.push({ slot: 3, modelId: m3, nation: n3 });
    }
  }

  return out;
}

export interface RunwayClearanceSpec {
  type: 'helipad' | 'runway';
  rotorRadius: number;
  forwardLen: number;
  rearLen: number;
  halfWidth: number;
}

export const AVIATION_CLEARANCE: Record<AviationTowerType, RunwayClearanceSpec> = {
  helicopter_base: { type: 'helipad', rotorRadius: 4.5, forwardLen: 0, rearLen: 0, halfWidth: 4.5 },
  gunship_runway: { type: 'runway', rotorRadius: 0, forwardLen: 10.0, rearLen: 8.0, halfWidth: 2.3 },
  jet_air_base: { type: 'runway', rotorRadius: 0, forwardLen: 10.5, rearLen: 8.5, halfWidth: 2.5 },
};

export interface AviationSlotSnapshot {
  slot: 1 | 2 | 3;
  active: boolean;
  modelId?: AircraftModelId;
  name: string;
  short: string;
  nation?: AirNation | 'starter';
  phase: 'locked' | 'reloading' | 'takeoff' | 'patrol' | 'rtb' | 'blocked';
  timer: number;
  maxTimer: number;
  traits?: string[];
  hidden?: boolean;
  fighter?: boolean;
}

export interface AviationTowerSnapshot {
  patrolX: number;
  patrolZ: number;
  patrolRadius: number;
  runwayYaw: number;
  runwayBlocked: boolean;
  slot2Nation: AirNation | null;
  slot3Nation: AirNation | null;
  awaitingNationSlot: 2 | 3 | null;
  slots: [AviationSlotSnapshot, AviationSlotSnapshot, AviationSlotSnapshot];
}
