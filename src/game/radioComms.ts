import type { RadioSpeaker } from './audio';
import type { MapId } from './types';

export type { RadioSpeaker };

export type RadioBiome = 'coastal' | 'alpine' | 'urban' | 'desert';

export type RadioPriority = 'critical' | 'ambient';

export interface RadioCommsLine {
  speaker: RadioSpeaker;
  text: string;
}

export interface RadioCommsEvent {
  seq: number;
  groupId: string;
  priority: RadioPriority;
  lines: RadioCommsLine[];
}

export interface SpeakerMeta {
  callsign: string;
  role: string;
  accent: string;
  border: string;
  badgeBg: string;
  cadenceMs: number;
}

export const SPEAKER_META: Record<RadioSpeaker, SpeakerMeta> = {
  commander: {
    callsign: 'COMMANDER',
    role: 'FOB ACTUAL',
    accent: '#f0ad42',
    border: '#d99026',
    badgeBg: '#2e2412',
    cadenceMs: 38,
  },
  scout: {
    callsign: 'SCOUT',
    role: 'RECON LEAD',
    accent: '#9ec278',
    border: '#6e8c50',
    badgeBg: '#1c2615',
    cadenceMs: 26,
  },
  drone_op: {
    callsign: 'DRONE OP',
    role: 'ISR OVERWATCH',
    accent: '#38bdf8',
    border: '#0284c7',
    badgeBg: '#0f2230',
    cadenceMs: 24,
  },
  jtac: {
    callsign: 'JTAC / OVERLORD',
    role: 'AIR CONTROL',
    accent: '#fb923c',
    border: '#ea580c',
    badgeBg: '#2e1a10',
    cadenceMs: 30,
  },
  ac130: {
    callsign: 'AC-130 GUNNER',
    role: 'SPECTRE 4-1',
    accent: '#7dd3fc',
    border: '#0ea5e9',
    badgeBg: '#102432',
    cadenceMs: 31,
  },
  vtol: {
    callsign: 'VTOL PILOT',
    role: 'VALKYRIE 2',
    accent: '#c4b5fd',
    border: '#7c3aed',
    badgeBg: '#211834',
    cadenceMs: 29,
  },
  vance: {
    callsign: 'COMMANDANT VANCE',
    role: 'IRON TECHNICAL',
    accent: '#f87171',
    border: '#dc2626',
    badgeBg: '#2e1414',
    cadenceMs: 36,
  },
  kaelen: {
    callsign: 'COLONEL KAELEN',
    role: 'APEX VANGUARD',
    accent: '#fb7185',
    border: '#be123c',
    badgeBg: '#2b121b',
    cadenceMs: 40,
  },
};

export function getSpeakerCadenceMs(speaker: RadioSpeaker): number {
  return SPEAKER_META[speaker]?.cadenceMs ?? 30;
}

export function classifyMapBiome(
  mapId: MapId,
  opName?: string,
  terrainNote?: string,
): RadioBiome {
  const hay = `${mapId} ${opName ?? ''} ${terrainNote ?? ''}`.toLowerCase();
  if (/alpine|snow|gotthard|glacier|tundra|ridge|mountain|winter|pass|switchback/.test(hay)) {
    return 'alpine';
  }
  if (/harbor|coast|island|archipelago|strait|river|sea|maritime|mactan|dock|bridge/.test(hay)) {
    return 'coastal';
  }
  if (/desert|canyon|slag|gorge|dune|reactor|hot planet|crash site|detour|insurgent/.test(hay)) {
    return 'desert';
  }
  if (/urban|port|subway|kowloon|container|city|scrapyard|industrial|metro|labyrinth|military_base/.test(hay)) {
    return 'urban';
  }
  return 'desert';
}

export const MAP_INTRO_SCRIPTS: Record<RadioBiome, RadioCommsLine[]> = {
  coastal: [
    { speaker: 'scout', text: 'Salt spray is chewing up optics — bridgeheads are live and visibility is dropping.' },
    { speaker: 'drone_op', text: 'Thermal feeds over the strait show fast movers hugging the shoreline.' },
    { speaker: 'commander', text: 'Lock down the crossing and keep water lanes covered. Hold the perimeter!' },
  ],
  alpine: [
    { speaker: 'scout', text: 'Switchbacks are iced over and wind chill is brutal. Enemy armor is climbing fast.' },
    { speaker: 'drone_op', text: 'Altitude readout nominal — cliff overlooks give us clean high-angle sightlines.' },
    { speaker: 'commander', text: 'Anchor the ridgeline and bleed them on the turns. Weapons free!' },
  ],
  urban: [
    { speaker: 'scout', text: 'Tight alleys and steel containers — zero room for sloppy crossfires down here.' },
    { speaker: 'drone_op', text: 'Stack radar pings are bouncing off the gantries. Watch blind corners closely.' },
    { speaker: 'commander', text: 'Control the choke points and deny every lane. Execute deployment!' },
  ],
  desert: [
    { speaker: 'scout', text: 'Heat haze is thick across the basin. Dust plumes rolling in from the canyon rim.' },
    { speaker: 'drone_op', text: 'Long-range infrared locked — convoy signatures inbound along the main corridor.' },
    { speaker: 'commander', text: 'Keep barrels cool and stagger your fire. Do not let them breach HQ!' },
  ],
};

export const HIDDEN_SPOTTED_SCRIPTS: {
  setA: RadioCommsLine[];
  setB: RadioCommsLine[];
  setC_noDetect: RadioCommsLine[];
} = {
  setA: [
    { speaker: 'drone_op', text: 'Warning — optical shimmer on the road! Cloaked hostiles slipping inside range.' },
    { speaker: 'scout', text: 'I see heat ripples only. Light them up before they bypass the front line!' },
  ],
  setB: [
    { speaker: 'scout', text: 'Ghost contacts! Stealth units are phasing past our forward perimeter!' },
    { speaker: 'commander', text: 'Switch optics to thermal and focus hidden-detection coverage immediately.' },
  ],
  setC_noDetect: [
    { speaker: 'drone_op', text: 'CRITICAL — stealth hostiles detected, and we have zero active Hidden Detection!' },
    { speaker: 'commander', text: 'Get a Recon Sniper, Radar Aura, or flare-capable unit online right now!' },
  ],
};

export const STRIKE_CALLOUTS = {
  airstrike: [
    { speaker: 'commander', text: 'Danger close — calling tactical carpet airstrike on target coordinates!' },
    { speaker: 'jtac', text: 'Copy Actual. Fast movers rolling hot — bombs away in three!' },
  ] as RadioCommsLine[],
  jtac_strike_jet: [
    { speaker: 'jtac', text: 'Overlord to F-16 Viper — paint is live, cleared hot for close air support!' },
  ] as RadioCommsLine[],
  jtac_a10: [
    { speaker: 'jtac', text: 'Hog 1-1 inbound on target vector — standby for 30mm BRRRT run!' },
  ] as RadioCommsLine[],
  jtac_napalm: [
    { speaker: 'jtac', text: 'Incendiary run approved. Illuminating target zone — napalm and flares away!' },
  ] as RadioCommsLine[],
  jtac_bomber: [
    { speaker: 'jtac', text: 'Heavy bomber overhead on final line. Carpet payload released — brace for shockwave!' },
  ] as RadioCommsLine[],
  jtac_apex: [
    { speaker: 'jtac', text: 'Sky-Marshal package deployed — A-10 and Stratofortress converging on the road!' },
    { speaker: 'commander', text: 'Clear the corridor. Leave nothing standing.' },
  ] as RadioCommsLine[],
  ac130: [
    { speaker: 'ac130', text: 'Spectre 4-1 on station. Guns hot — cycling 25mm, Bofors 40mm, and 105mm howitzer.' },
    { speaker: 'commander', text: 'Light up the kill zone, Spectre. You have weapons release.' },
  ] as RadioCommsLine[],
  vtol: [
    { speaker: 'vtol', text: 'Valkyrie 2 entering AO. Hover thrusters locked — ready on manual flight vector!' },
  ] as RadioCommsLine[],
  nuke: [
    { speaker: 'scout', text: 'Marksman chambering tactical nuclear payload... everyone look away!' },
    { speaker: 'commander', text: 'Authorized. Fire on high-value target — clear the blast radius!' },
  ] as RadioCommsLine[],
  boss_arrival: [
    { speaker: 'drone_op', text: 'Seismic spike on perimeter sensors! Massive armored Boss signature entering sector!' },
    { speaker: 'scout', text: 'All batteries shift fire — hit that monster with everything we have!' },
  ] as RadioCommsLine[],
  low_hp: [
    { speaker: 'commander', text: 'HQ integrity below 35 percent! Patch the line and concentrate fire NOW!' },
  ] as RadioCommsLine[],
};

export const DETOUR_COMMS = {
  wave1_intro: [
    { speaker: 'commander', text: 'Mayday, mayday... dropship is down. Hull is totaled, and this definitely isn\'t Earth.' },
    { speaker: 'drone_op', text: 'Commander?! Barely got a lock on your beacon! Hostiles converging from THREE paths—gather scrap to repair your ship\'s cannon and thrusters!' },
    { speaker: 'scout', text: 'Only three supply pods survived the crash! Toggle your Field Radio to place them—and use your rifle to cover yourself!' },
  ] as RadioCommsLine[],
  wave13_boss_arrival: [
    { speaker: 'drone_op', text: 'Commander, standard weapons aren\'t putting that winged titan down! Get on the Ship\'s Cannon and cripple its WINGS before we lift off!' },
  ] as RadioCommsLine[],
  mega_beam_warning: [
    { speaker: 'commander', text: 'It\'s charging a mega-beam! Everybody fall back—get inside the dropship boarding ramp NOW!' },
  ] as RadioCommsLine[],
  bad_ending: [
    { speaker: 'drone_op', text: 'Commander, watch your six! Its wings are still intact—it\'s airborne and latching onto your hull! Brace for impact!!' },
  ] as RadioCommsLine[],
  good_ending: [
    { speaker: 'commander', text: 'Wings are shredded—it\'s grounded! Thrusters at maximum, punching out of atmosphere!' },
  ] as RadioCommsLine[],
};

export const BOSS_INTRO_SCRIPTS = {
  vance: [
    { speaker: 'vance', text: 'You\'re trapped on my turf now, Vanguard! Scrap \'em!' },
    { speaker: 'scout', text: 'Aim for the engine block!' },
  ] as RadioCommsLine[],
  kaelen: [
    { speaker: 'kaelen', text: 'Your little barricades won\'t stop main battle armor, Commander.' },
  ] as RadioCommsLine[],
  typhoon_dreadnought: [
    { speaker: 'drone_op', text: 'Massive amphibious dreadnought incoming—water levels spiking fast! Get troops onto the high cliffs!' },
  ] as RadioCommsLine[],
  kronos_rail: [
    { speaker: 'scout', text: 'Is that... an armored train on the viaduct?! Who builds a cannon that big?!' },
  ] as RadioCommsLine[],
  ignis_warden: [
    { speaker: 'drone_op', text: 'Thermal readings off the charts! Stay clear of its core when it overheats!' },
  ] as RadioCommsLine[],
  bio_leviathan: [
    { speaker: 'commander', text: 'All units, open fire! Marksman, ready the nuclear payload—do NOT let that thing reach the base!' },
  ] as RadioCommsLine[],
};
