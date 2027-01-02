export type MusicTrack =
  | 'command'
  | 'combat'
  | 'boss'
  | 'map_river_crossing'
  | 'map_desert_outpost'
  | 'map_military_base'
  | 'map_desert_insurgent_base'
  | 'map_harbor'
  | 'map_scrapyard_yard'
  | 'map_the_detour'
  | 'boss_warlord'
  | 'boss_leviathan'
  | 'boss_overlord'
  | 'event_nightmare'
  | 'event_detour'
  | 'event_mire'
  | 'event_harbor'
  | 'event_void_cave'
  | 'seasonal_winter'
  | 'seasonal_halloween'
  | 'seasonal_lunar';

export type MusicCategory = 'Lobby' | 'Maps' | 'Bosses' | 'Events' | 'Seasonal';

export interface MusicTrackMeta {
  id: MusicTrack;
  title: string;
  category: MusicCategory;
  bpm: number;
  mood: string;
  keyLabel: string;
}

export const MUSIC_LIBRARY: MusicTrackMeta[] = [
  { id: 'command', title: 'Forward Operating Base', category: 'Lobby', bpm: 86, mood: 'Grounded tactical march', keyLabel: 'D minor' },
  { id: 'map_river_crossing', title: 'Bridgehead Watch', category: 'Maps', bpm: 102, mood: 'Steady river crossing', keyLabel: 'G minor' },
  { id: 'map_desert_outpost', title: 'Red Dune Patrol', category: 'Maps', bpm: 108, mood: 'Arid tension', keyLabel: 'D Phrygian' },
  { id: 'map_military_base', title: 'Iron Perimeter', category: 'Maps', bpm: 112, mood: 'Armored cadence', keyLabel: 'C minor' },
  { id: 'map_desert_insurgent_base', title: 'Canyon Ambush', category: 'Maps', bpm: 116, mood: 'Driving percussion', keyLabel: 'E minor' },
  { id: 'map_harbor', title: 'Cold Harbor', category: 'Maps', bpm: 98, mood: 'Naval horn swell', keyLabel: 'A minor' },
  { id: 'map_scrapyard_yard', title: 'Salvage Yard', category: 'Maps', bpm: 110, mood: 'Metallic foundry pulse', keyLabel: 'F# minor' },
  { id: 'map_the_detour', title: 'Ashfall Corridor', category: 'Maps', bpm: 122, mood: 'Urgent thermal siege', keyLabel: 'C Phrygian' },
  { id: 'boss_warlord', title: 'Iron Warlord', category: 'Bosses', bpm: 128, mood: 'Heavy brass assault', keyLabel: 'C# minor' },
  { id: 'boss_leviathan', title: 'Abyssal Dreadnought', category: 'Bosses', bpm: 118, mood: 'Deep naval horn terror', keyLabel: 'A minor' },
  { id: 'boss_overlord', title: 'Overlord Protocol', category: 'Bosses', bpm: 136, mood: 'Relentless double-time', keyLabel: 'F minor' },
  { id: 'event_nightmare', title: 'Nightmare Protocol', category: 'Events', bpm: 124, mood: 'Dread & field snare', keyLabel: 'D harmonic min' },
  { id: 'event_detour', title: 'Thermal Breach', category: 'Events', bpm: 126, mood: 'Volcanic pressure', keyLabel: 'B Phrygian' },
  { id: 'event_mire', title: 'Containment Mire', category: 'Events', bpm: 100, mood: 'Brooding bio-hazard', keyLabel: 'G minor' },
  { id: 'event_harbor', title: 'Dockside Leviathan', category: 'Events', bpm: 114, mood: 'Stormy dock defense', keyLabel: 'A minor' },
  { id: 'event_void_cave', title: 'Missing Cave Anomaly', category: 'Events', bpm: 92, mood: 'Hollow sonar pulse', keyLabel: 'Eb minor' },
  { id: 'seasonal_winter', title: 'Winter Offensive', category: 'Seasonal', bpm: 104, mood: 'Crisp snow march', keyLabel: 'E minor' },
  { id: 'seasonal_halloween', title: 'Halloween Night', category: 'Seasonal', bpm: 96, mood: 'Field bell & shadows', keyLabel: 'C minor' },
  { id: 'seasonal_lunar', title: 'Lunar New Year', category: 'Seasonal', bpm: 116, mood: 'Taiko & celebration', keyLabel: 'G pentatonic' },
];

export const MUSIC_META_MAP: Record<MusicTrack, MusicTrackMeta> = Object.fromEntries(
  MUSIC_LIBRARY.map((m) => [m.id, m])
) as Record<MusicTrack, MusicTrackMeta>;

// Legacy fallback labels
MUSIC_META_MAP.combat = { id: 'combat', title: 'Field Engagement', category: 'Maps', bpm: 112, mood: 'Tactical combat', keyLabel: 'E minor' };
MUSIC_META_MAP.boss = { id: 'boss', title: 'High-Value Threat', category: 'Bosses', bpm: 128, mood: 'Boss assault', keyLabel: 'C# minor' };

type SongSection = 'intro' | 'verse' | 'build' | 'variation';

interface TrackComposition {
  stepMs: number;
  /** Semitone root offset from C2 (65.41 Hz) or explicit Hz helper */
  rootMidi: number;
  /** Scale intervals in semitones */
  scale: number[];
  /** 16-step chord root degree per 16-step bar (length 4 bars for verse/build/var, 2 for intro) */
  progVerse: number[];
  progBuild: number[];
  progVar: number[];
  /** 16-step melody degrees (-1 = rest) for each section */
  leadVerse: number[];
  leadBuild: number[];
  leadVar: number[];
  /** 16-step counter-brass / ostinato degrees (-1 = rest) */
  brassOst: number[];
  /** 16-step snare hit intensity (0..1) */
  snare: number[];
  /** 16-step field kick / timpani hit intensity (0..1) */
  kick: number[];
  /** Radio chatter chance per bar boundary */
  radioChance: number;
  /** Lead waveform & filter */
  leadWave: OscillatorType;
  leadFilter: number;
  /** Brass filter warmth */
  brassFilter: number;
  /** Percussion brightness & character */
  percStyle: 'military' | 'naval' | 'industrial' | 'taiko' | 'spooky' | 'winter';
  isBoss?: boolean;
  isLobby?: boolean;
}

const NOTE_BASE_A4 = 440;
function midiToHz(midi: number): number {
  return NOTE_BASE_A4 * Math.pow(2, (midi - 69) / 12);
}

function degToHz(rootMidi: number, scale: number[], degree: number, octaveShift = 0): number {
  const len = scale.length;
  const wrapped = ((degree % len) + len) % len;
  const oct = Math.floor(degree / len) + octaveShift;
  return midiToHz(rootMidi + scale[wrapped] + oct * 12);
}

const MINOR = [0, 2, 3, 5, 7, 8, 10];
const HARM_MIN = [0, 2, 3, 5, 7, 8, 11];
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const PENT_MAJ = [0, 2, 4, 7, 9];

const COMPOSITIONS: Record<MusicTrack, TrackComposition> = {
  // ── Lobby: Forward Operating Base (D minor calm military readiness) ──────────
  command: {
    stepMs: 174, // ~86 BPM 16ths
    rootMidi: 38, // D2
    scale: MINOR,
    progVerse: [0, 0, 5, 6],
    progBuild: [0, 3, 5, 4],
    progVar: [0, 6, 5, 4],
    leadVerse: [4, -1, -1, -1, 5, -1, 4, -1, 2, -1, -1, -1, 3, -1, 1, -1],
    leadBuild: [4, -1, 4, -1, 7, -1, 6, 5, 4, -1, 3, -1, 2, -1, 1, -1],
    leadVar: [7, -1, 6, -1, 5, -1, 4, -1, 5, -1, 4, -1, 2, -1, 0, -1],
    brassOst: [0, -1, -1, -1, -1, -1, 4, -1, 0, -1, -1, -1, 2, -1, -1, -1],
    snare: [0, 0, 0, 0, 0.35, 0, 0, 0.15, 0, 0, 0, 0, 0.4, 0, 0.2, 0.18],
    kick: [0.85, 0, 0, 0, 0, 0, 0.45, 0, 0.75, 0, 0, 0, 0, 0, 0.35, 0],
    radioChance: 0.45,
    leadWave: 'triangle',
    leadFilter: 1350,
    brassFilter: 720,
    percStyle: 'military',
    isLobby: true,
  },
  // ── Legacy fallback combat ─────────────────────────────────────────────────
  combat: {
    stepMs: 134,
    rootMidi: 40, // E2
    scale: MINOR,
    progVerse: [0, 0, 5, 6],
    progBuild: [0, 3, 4, 6],
    progVar: [0, 5, 3, 4],
    leadVerse: [0, -1, 2, -1, 4, -1, 3, 2, 4, -1, -1, 5, 4, -1, 2, -1],
    leadBuild: [4, 4, -1, 5, 7, -1, 6, -1, 5, -1, 4, -1, 3, 2, 1, -1],
    leadVar: [7, -1, 4, 5, 6, -1, 5, 4, 3, -1, 2, 4, 5, -1, 4, -1],
    brassOst: [0, -1, 0, -1, 4, -1, 0, -1, 0, -1, 0, -1, 2, -1, 4, -1],
    snare: [0, 0, 0.4, 0, 0.9, 0, 0.3, 0.25, 0, 0.2, 0.4, 0, 0.95, 0.25, 0.35, 0.4],
    kick: [1, 0, 0, 0.6, 0, 0, 0.8, 0, 1, 0, 0, 0.5, 0, 0, 0.7, 0.35],
    radioChance: 0.32,
    leadWave: 'sawtooth',
    leadFilter: 1550,
    brassFilter: 920,
    percStyle: 'military',
  },
  // ── Legacy fallback boss ───────────────────────────────────────────────────
  boss: {
    stepMs: 117,
    rootMidi: 37, // C#2
    scale: PHRYGIAN,
    progVerse: [0, 1, 0, 6],
    progBuild: [0, 1, 3, 2],
    progVar: [0, 6, 1, 4],
    leadVerse: [0, -1, 1, 0, 4, -1, 3, -1, 1, -1, 0, -1, 4, 3, 1, -1],
    leadBuild: [7, 7, -1, 8, 7, -1, 5, 4, 3, -1, 4, -1, 1, -1, 0, -1],
    leadVar: [4, 4, 5, 4, 3, -1, 1, -1, 0, 1, 3, 4, 5, -1, 4, -1],
    brassOst: [0, 0, -1, 0, 1, -1, 0, -1, 0, 0, -1, 4, 3, -1, 1, -1],
    snare: [0, 0.3, 0.5, 0.3, 1, 0, 0.45, 0.55, 0, 0.35, 0.6, 0.25, 1, 0.4, 0.7, 0.8],
    kick: [1, 0, 0.7, 0, 0.9, 0.5, 0, 0.6, 1, 0, 0.75, 0, 0.95, 0.6, 0.5, 0],
    radioChance: 0.25,
    leadWave: 'sawtooth',
    leadFilter: 1750,
    brassFilter: 1080,
    percStyle: 'industrial',
    isBoss: true,
  },
  // ── Map 1: River Crossing (G minor — Bridgehead Watch) ─────────────────────
  map_river_crossing: {
    stepMs: 147, // 102 BPM
    rootMidi: 43, // G2
    scale: MINOR,
    progVerse: [0, 5, 6, 4],
    progBuild: [0, 3, 5, 6],
    progVar: [0, 2, 5, 4],
    leadVerse: [4, -1, 2, -1, 3, -1, 4, -1, 5, -1, 4, 2, 1, -1, -1, -1],
    leadBuild: [4, -1, 5, -1, 6, -1, 7, -1, 5, 4, 3, -1, 2, -1, 4, -1],
    leadVar: [7, -1, -1, 6, 5, -1, 4, -1, 3, -1, 4, 2, 1, -1, 0, -1],
    brassOst: [0, -1, -1, 0, 4, -1, -1, -1, 0, -1, 2, -1, 4, -1, -1, -1],
    snare: [0, 0, 0.32, 0, 0.85, 0, 0.25, 0.2, 0, 0.15, 0.38, 0, 0.9, 0, 0.4, 0.25],
    kick: [0.95, 0, 0, 0.5, 0, 0, 0.75, 0, 0.9, 0, 0, 0.4, 0, 0.35, 0.7, 0],
    radioChance: 0.35,
    leadWave: 'triangle',
    leadFilter: 1500,
    brassFilter: 860,
    percStyle: 'military',
  },
  // ── Map 2: Desert Outpost (D Dorian — Red Dune Patrol) ─────────────────────
  map_desert_outpost: {
    stepMs: 139, // 108 BPM
    rootMidi: 38, // D2
    scale: DORIAN,
    progVerse: [0, 0, 3, 6],
    progBuild: [0, 6, 3, 4],
    progVar: [0, 1, 3, 0],
    leadVerse: [0, -1, 4, -1, 3, 2, 0, -1, 4, -1, 5, 4, 2, -1, -1, -1],
    leadBuild: [4, -1, 5, 6, 5, -1, 4, -1, 3, -1, 4, -1, 2, 1, 0, -1],
    leadVar: [7, -1, 5, -1, 4, -1, 3, 4, 5, -1, 2, -1, 3, -1, 0, -1],
    brassOst: [0, -1, 0, 0, -1, 4, -1, -1, 0, -1, 0, -1, 3, -1, 2, -1],
    snare: [0, 0.2, 0.45, 0, 0.75, 0, 0.4, 0.25, 0, 0.25, 0.5, 0.2, 0.85, 0, 0.45, 0.3],
    kick: [0.95, 0, 0, 0.65, 0, 0, 0.8, 0, 0.9, 0, 0.5, 0, 0, 0.4, 0.7, 0],
    radioChance: 0.38,
    leadWave: 'sawtooth',
    leadFilter: 1380,
    brassFilter: 790,
    percStyle: 'military',
  },
  // ── Map 3: Military Base (C minor — Iron Perimeter) ────────────────────────
  map_military_base: {
    stepMs: 134, // 112 BPM
    rootMidi: 36, // C2
    scale: MINOR,
    progVerse: [0, 4, 5, 3],
    progBuild: [0, 5, 6, 4],
    progVar: [0, 6, 4, 5],
    leadVerse: [4, -1, 4, 5, 4, -1, 2, -1, 3, -1, 2, 1, 0, -1, 4, -1],
    leadBuild: [0, -1, 2, 4, 5, -1, 4, -1, 6, -1, 5, 4, 3, -1, 4, -1],
    leadVar: [7, -1, 7, 6, 5, -1, 4, -1, 4, 5, 6, -1, 5, -1, 4, -1],
    brassOst: [0, -1, 0, -1, 0, -1, 4, -1, 0, -1, 0, -1, 3, -1, 4, -1],
    snare: [0, 0.22, 0.45, 0.2, 0.95, 0, 0.35, 0.3, 0, 0.25, 0.5, 0.2, 1, 0.3, 0.55, 0.5],
    kick: [1, 0, 0.4, 0, 0.85, 0, 0, 0.5, 1, 0, 0.4, 0, 0.85, 0, 0.6, 0],
    radioChance: 0.4,
    leadWave: 'sawtooth',
    leadFilter: 1450,
    brassFilter: 880,
    percStyle: 'military',
  },
  // ── Map 4: Desert Insurgent Base (E minor — Canyon Ambush) ─────────────────
  map_desert_insurgent_base: {
    stepMs: 129, // 116 BPM
    rootMidi: 40, // E2
    scale: MINOR,
    progVerse: [0, 6, 5, 4],
    progBuild: [0, 3, 5, 6],
    progVar: [0, 1, 5, 4],
    leadVerse: [4, 4, -1, 2, 3, -1, 1, -1, 2, -1, 4, -1, 5, 4, 2, -1],
    leadBuild: [4, -1, 5, -1, 7, -1, 6, 5, 4, -1, 3, 2, 4, -1, 5, -1],
    leadVar: [7, 6, 5, -1, 4, -1, 2, -1, 3, -1, 5, 4, 2, -1, 0, -1],
    brassOst: [0, 0, -1, 0, 2, -1, 4, -1, 0, 0, -1, 0, 5, -1, 4, -1],
    snare: [0, 0, 0.5, 0.25, 0.9, 0, 0.4, 0.3, 0, 0.3, 0.55, 0, 0.95, 0.25, 0.5, 0.45],
    kick: [1, 0, 0, 0.7, 0, 0, 0.8, 0.4, 1, 0, 0, 0.65, 0, 0, 0.85, 0],
    radioChance: 0.3,
    leadWave: 'sawtooth',
    leadFilter: 1580,
    brassFilter: 940,
    percStyle: 'military',
  },
  // ── Map 5: Harbor (A minor — Cold Harbor) ──────────────────────────────────
  map_harbor: {
    stepMs: 153, // 98 BPM
    rootMidi: 45, // A2
    scale: MINOR,
    progVerse: [0, 5, 3, 4],
    progBuild: [0, 6, 5, 4],
    progVar: [0, 2, 5, 6],
    leadVerse: [0, -1, -1, 2, 4, -1, 3, -1, 2, -1, 1, -1, 0, -1, -1, -1],
    leadBuild: [4, -1, 4, -1, 5, -1, 7, -1, 6, -1, 5, -1, 4, -1, 3, -1],
    leadVar: [7, -1, 5, -1, 4, -1, 2, -1, 3, -1, 4, -1, 2, -1, 0, -1],
    brassOst: [0, -1, -1, -1, 4, -1, -1, -1, 0, -1, -1, -1, 3, -1, 4, -1],
    snare: [0, 0, 0, 0.25, 0.75, 0, 0, 0.2, 0, 0, 0.3, 0, 0.8, 0, 0.35, 0.25],
    kick: [1, 0, 0, 0, 0.55, 0, 0.75, 0, 0.9, 0, 0, 0, 0.5, 0, 0.65, 0],
    radioChance: 0.4,
    leadWave: 'triangle',
    leadFilter: 1280,
    brassFilter: 740,
    percStyle: 'naval',
  },
  // ── Map 6: Scrapyard (F# minor — Salvage Yard) ─────────────────────────────
  map_scrapyard_yard: {
    stepMs: 136, // 110 BPM
    rootMidi: 42, // F#2
    scale: MINOR,
    progVerse: [0, 0, 3, 5],
    progBuild: [0, 4, 5, 6],
    progVar: [0, 6, 3, 4],
    leadVerse: [0, -1, 0, 3, 4, -1, 2, -1, 0, -1, 4, -1, 5, -1, 4, -1],
    leadBuild: [4, 4, -1, 3, 2, -1, 4, -1, 5, -1, 6, -1, 7, -1, 4, -1],
    leadVar: [7, -1, 4, 3, 2, -1, 0, -1, 3, 4, 5, -1, 4, -1, 2, -1],
    brassOst: [0, 0, -1, -1, 0, -1, 4, 0, 0, -1, -1, 0, 3, -1, 2, -1],
    snare: [0, 0.15, 0.5, 0, 0.9, 0.2, 0.45, 0.2, 0, 0.25, 0.55, 0.15, 0.95, 0.3, 0.5, 0.35],
    kick: [1, 0, 0.55, 0, 0.8, 0, 0, 0.6, 1, 0, 0.55, 0, 0.85, 0, 0.6, 0.4],
    radioChance: 0.28,
    leadWave: 'square',
    leadFilter: 1120,
    brassFilter: 760,
    percStyle: 'industrial',
  },
  // ── Map 7: The Detour (C Phrygian — Ashfall Corridor) ──────────────────────
  map_the_detour: {
    stepMs: 123, // 122 BPM
    rootMidi: 36, // C2
    scale: PHRYGIAN,
    progVerse: [0, 1, 0, 6],
    progBuild: [0, 1, 4, 1],
    progVar: [0, 3, 1, 0],
    leadVerse: [0, -1, 1, -1, 4, 3, 1, -1, 0, -1, 1, 3, 4, -1, 1, -1],
    leadBuild: [4, -1, 5, -1, 7, -1, 8, -1, 7, 5, 4, -1, 3, 1, 0, -1],
    leadVar: [7, -1, 4, 5, 4, 3, 1, -1, 0, 1, 3, 4, 5, -1, 1, -1],
    brassOst: [0, 0, -1, 1, 0, -1, 4, -1, 0, 0, -1, 1, 3, -1, 1, -1],
    snare: [0, 0.25, 0.55, 0.2, 0.95, 0, 0.45, 0.4, 0, 0.3, 0.6, 0.25, 1, 0.35, 0.6, 0.55],
    kick: [1, 0, 0.6, 0, 0.9, 0.4, 0, 0.55, 1, 0, 0.65, 0, 0.9, 0.45, 0.5, 0],
    radioChance: 0.26,
    leadWave: 'sawtooth',
    leadFilter: 1520,
    brassFilter: 980,
    percStyle: 'industrial',
  },
  // ── Boss 1: Iron Warlord ───────────────────────────────────────────────────
  boss_warlord: {
    stepMs: 117, // 128 BPM
    rootMidi: 37, // C#2
    scale: PHRYGIAN,
    progVerse: [0, 1, 0, 6],
    progBuild: [0, 1, 3, 4],
    progVar: [0, 6, 1, 4],
    leadVerse: [0, -1, 1, 0, 4, -1, 3, -1, 1, -1, 0, -1, 4, 3, 1, -1],
    leadBuild: [7, 7, -1, 8, 7, -1, 5, 4, 3, -1, 4, -1, 1, -1, 0, -1],
    leadVar: [4, 4, 5, 4, 3, -1, 1, -1, 0, 1, 3, 4, 5, -1, 4, -1],
    brassOst: [0, 0, -1, 0, 1, -1, 0, -1, 0, 0, -1, 4, 3, -1, 1, -1],
    snare: [0, 0.3, 0.55, 0.3, 1, 0, 0.45, 0.55, 0, 0.35, 0.6, 0.25, 1, 0.4, 0.7, 0.8],
    kick: [1, 0, 0.7, 0, 0.9, 0.5, 0, 0.6, 1, 0, 0.75, 0, 0.95, 0.6, 0.5, 0],
    radioChance: 0.22,
    leadWave: 'sawtooth',
    leadFilter: 1750,
    brassFilter: 1080,
    percStyle: 'industrial',
    isBoss: true,
  },
  // ── Boss 2: Abyssal Dreadnought (Leviathan) ────────────────────────────────
  boss_leviathan: {
    stepMs: 127, // 118 BPM
    rootMidi: 33, // A1 deep naval
    scale: HARM_MIN,
    progVerse: [0, 5, 4, 0],
    progBuild: [0, 3, 5, 4],
    progVar: [0, 6, 5, 4],
    leadVerse: [0, -1, -1, 4, 5, -1, 4, -1, 3, -1, 2, -1, 4, -1, 6, -1],
    leadBuild: [4, -1, 5, -1, 7, -1, 6, 5, 4, -1, 3, -1, 6, -1, 7, -1],
    leadVar: [7, -1, 6, -1, 5, -1, 4, -1, 3, -1, 2, 1, 4, -1, 0, -1],
    brassOst: [0, -1, 0, -1, 4, -1, 0, -1, 5, -1, 4, -1, 4, -1, 0, -1],
    snare: [0, 0, 0.45, 0.2, 0.9, 0, 0.4, 0.35, 0, 0.25, 0.5, 0.2, 1, 0.3, 0.6, 0.65],
    kick: [1, 0, 0.55, 0, 0.95, 0, 0.5, 0.5, 1, 0, 0.6, 0, 0.95, 0, 0.7, 0.4],
    radioChance: 0.24,
    leadWave: 'sawtooth',
    leadFilter: 1320,
    brassFilter: 760,
    percStyle: 'naval',
    isBoss: true,
  },
  // ── Boss 3: Overlord Protocol (Globex / Nightmare Finale) ──────────────────
  boss_overlord: {
    stepMs: 110, // 136 BPM
    rootMidi: 41, // F2
    scale: HARM_MIN,
    progVerse: [0, 0, 5, 4],
    progBuild: [0, 3, 6, 4],
    progVar: [0, 5, 6, 4],
    leadVerse: [0, 0, 4, -1, 5, 4, 3, -1, 2, -1, 4, -1, 6, -1, 4, -1],
    leadBuild: [7, -1, 6, -1, 5, 4, 3, -1, 4, 5, 6, -1, 7, -1, 6, -1],
    leadVar: [7, 7, 5, 4, 6, -1, 4, 3, 2, 3, 4, 5, 6, -1, 7, -1],
    brassOst: [0, 0, 4, 0, 0, 0, 5, 4, 0, 0, 3, 0, 4, 4, 6, -1],
    snare: [0.3, 0.25, 0.6, 0.3, 1, 0.25, 0.55, 0.45, 0.3, 0.35, 0.65, 0.3, 1, 0.45, 0.75, 0.85],
    kick: [1, 0.5, 0, 0.7, 0.9, 0.5, 0, 0.7, 1, 0.5, 0.6, 0, 1, 0.6, 0.8, 0.45],
    radioChance: 0.2,
    leadWave: 'sawtooth',
    leadFilter: 1850,
    brassFilter: 1150,
    percStyle: 'industrial',
    isBoss: true,
  },
  // ── Event: Nightmare Protocol ──────────────────────────────────────────────
  event_nightmare: {
    stepMs: 121, // 124 BPM
    rootMidi: 38, // D2
    scale: HARM_MIN,
    progVerse: [0, 5, 4, 0],
    progBuild: [0, 1, 5, 4],
    progVar: [0, 6, 4, 5],
    leadVerse: [4, -1, 3, 2, 4, -1, 6, -1, 5, -1, 4, -1, 6, -1, 4, -1],
    leadBuild: [7, -1, 6, -1, 5, -1, 4, 3, 2, -1, 3, -1, 4, 5, 6, -1],
    leadVar: [7, -1, 4, -1, 6, -1, 5, -1, 4, 3, 2, -1, 4, -1, 0, -1],
    brassOst: [0, 0, -1, 4, 5, -1, 4, -1, 0, -1, 0, -1, 6, -1, 4, -1],
    snare: [0, 0.25, 0.55, 0.2, 0.95, 0, 0.45, 0.35, 0, 0.3, 0.6, 0.25, 1, 0.35, 0.6, 0.7],
    kick: [1, 0, 0.55, 0, 0.9, 0.45, 0, 0.55, 1, 0, 0.6, 0, 0.95, 0.5, 0.6, 0],
    radioChance: 0.3,
    leadWave: 'sawtooth',
    leadFilter: 1450,
    brassFilter: 880,
    percStyle: 'spooky',
  },
  // ── Event: Thermal Breach (The Detour) ─────────────────────────────────────
  event_detour: {
    stepMs: 119, // 126 BPM
    rootMidi: 35, // B1
    scale: PHRYGIAN,
    progVerse: [0, 1, 0, 4],
    progBuild: [0, 3, 1, 4],
    progVar: [0, 6, 1, 0],
    leadVerse: [0, -1, 1, 3, 4, -1, 1, -1, 5, -1, 4, 3, 1, -1, 0, -1],
    leadBuild: [4, -1, 5, -1, 7, 5, 4, -1, 3, -1, 1, 3, 4, -1, 5, -1],
    leadVar: [7, -1, 5, 4, 3, -1, 1, -1, 4, -1, 3, 1, 0, -1, 1, -1],
    brassOst: [0, 0, -1, 1, 0, 0, -1, 4, 0, -1, 1, -1, 3, -1, 1, -1],
    snare: [0, 0.25, 0.5, 0.25, 0.95, 0, 0.4, 0.45, 0, 0.3, 0.6, 0.25, 1, 0.35, 0.65, 0.55],
    kick: [1, 0, 0.6, 0, 0.9, 0.5, 0, 0.55, 1, 0, 0.65, 0, 0.95, 0.5, 0.65, 0],
    radioChance: 0.28,
    leadWave: 'sawtooth',
    leadFilter: 1580,
    brassFilter: 960,
    percStyle: 'industrial',
  },
  // ── Event: Containment Mire ────────────────────────────────────────────────
  event_mire: {
    stepMs: 150, // 100 BPM
    rootMidi: 43, // G2
    scale: MINOR,
    progVerse: [0, 0, 5, 3],
    progBuild: [0, 1, 5, 4],
    progVar: [0, 6, 5, 4],
    leadVerse: [0, -1, -1, 3, 2, -1, 1, -1, 4, -1, -1, 2, 1, -1, -1, -1],
    leadBuild: [2, -1, 3, -1, 4, -1, 5, -1, 4, -1, 2, -1, 1, -1, 4, -1],
    leadVar: [4, -1, 2, -1, 5, -1, 4, -1, 3, -1, 1, -1, 2, -1, 0, -1],
    brassOst: [0, -1, -1, -1, 3, -1, -1, -1, 0, -1, -1, 2, 5, -1, 4, -1],
    snare: [0, 0, 0.3, 0, 0.72, 0, 0.25, 0.2, 0, 0.15, 0.35, 0, 0.78, 0, 0.4, 0.25],
    kick: [0.95, 0, 0, 0.45, 0, 0, 0.7, 0, 0.9, 0, 0, 0.45, 0, 0.3, 0.65, 0],
    radioChance: 0.34,
    leadWave: 'triangle',
    leadFilter: 1180,
    brassFilter: 660,
    percStyle: 'spooky',
  },
  // ── Event: Dockside Leviathan (Harbor) ─────────────────────────────────────
  event_harbor: {
    stepMs: 132, // 114 BPM
    rootMidi: 45, // A2
    scale: MINOR,
    progVerse: [0, 5, 6, 4],
    progBuild: [0, 3, 5, 4],
    progVar: [0, 6, 3, 4],
    leadVerse: [4, -1, 2, 4, 5, -1, 4, -1, 3, -1, 2, -1, 0, -1, 4, -1],
    leadBuild: [4, -1, 5, -1, 7, -1, 6, 5, 4, -1, 5, -1, 6, -1, 4, -1],
    leadVar: [7, -1, 5, -1, 4, -1, 2, -1, 5, -1, 4, 2, 3, -1, 0, -1],
    brassOst: [0, -1, 0, -1, 4, -1, -1, 0, 5, -1, 4, -1, 3, -1, 4, -1],
    snare: [0, 0, 0.4, 0.2, 0.9, 0, 0.35, 0.25, 0, 0.2, 0.45, 0, 0.95, 0.2, 0.5, 0.4],
    kick: [1, 0, 0.45, 0, 0.85, 0, 0.6, 0, 1, 0, 0.45, 0, 0.85, 0, 0.7, 0],
    radioChance: 0.32,
    leadWave: 'sawtooth',
    leadFilter: 1420,
    brassFilter: 840,
    percStyle: 'naval',
  },
  // ── Event: Missing Cave Anomaly ────────────────────────────────────────────
  event_void_cave: {
    stepMs: 163, // 92 BPM
    rootMidi: 39, // Eb2
    scale: HARM_MIN,
    progVerse: [0, 0, 5, 6],
    progBuild: [0, 3, 5, 4],
    progVar: [0, 4, 5, 6],
    leadVerse: [4, -1, -1, -1, 6, -1, -1, 4, 2, -1, -1, -1, 3, -1, 1, -1],
    leadBuild: [4, -1, 5, -1, 6, -1, -1, 5, 4, -1, 3, -1, 2, -1, 6, -1],
    leadVar: [7, -1, -1, 6, 4, -1, -1, 2, 3, -1, 4, -1, 6, -1, 0, -1],
    brassOst: [0, -1, -1, -1, -1, -1, 4, -1, 0, -1, -1, -1, 5, -1, -1, -1],
    snare: [0, 0, 0, 0, 0.4, 0, 0, 0.15, 0, 0, 0.25, 0, 0.45, 0, 0.25, 0.2],
    kick: [0.9, 0, 0, 0, 0, 0, 0.5, 0, 0.85, 0, 0, 0, 0, 0, 0.45, 0],
    radioChance: 0.5,
    leadWave: 'sine',
    leadFilter: 1600,
    brassFilter: 640,
    percStyle: 'spooky',
  },
  // ── Seasonal: Winter Offensive ─────────────────────────────────────────────
  seasonal_winter: {
    stepMs: 144, // 104 BPM
    rootMidi: 40, // E2
    scale: MINOR,
    progVerse: [0, 5, 3, 4],
    progBuild: [0, 6, 5, 4],
    progVar: [0, 2, 5, 4],
    leadVerse: [7, -1, 4, -1, 5, -1, 4, 2, 3, -1, 2, -1, 4, -1, -1, -1],
    leadBuild: [4, -1, 5, 6, 7, -1, 6, 5, 4, -1, 3, -1, 2, -1, 4, -1],
    leadVar: [7, -1, 6, 5, 4, -1, 2, -1, 3, -1, 5, 4, 2, -1, 0, -1],
    brassOst: [0, -1, 4, -1, 0, -1, 2, -1, 0, -1, 4, -1, 3, -1, 4, -1],
    snare: [0, 0.18, 0.4, 0.18, 0.8, 0, 0.35, 0.22, 0, 0.18, 0.4, 0.18, 0.85, 0, 0.45, 0.35],
    kick: [0.95, 0, 0, 0.45, 0, 0, 0.7, 0, 0.9, 0, 0, 0.45, 0, 0.3, 0.65, 0],
    radioChance: 0.25,
    leadWave: 'triangle',
    leadFilter: 2200,
    brassFilter: 920,
    percStyle: 'winter',
  },
  // ── Seasonal: Halloween Night ──────────────────────────────────────────────
  seasonal_halloween: {
    stepMs: 156, // 96 BPM
    rootMidi: 36, // C2
    scale: HARM_MIN,
    progVerse: [0, 1, 5, 4],
    progBuild: [0, 6, 4, 0],
    progVar: [0, 3, 5, 4],
    leadVerse: [0, -1, 2, -1, 4, -1, 6, -1, 5, -1, 4, -1, 1, -1, 0, -1],
    leadBuild: [4, -1, 6, -1, 7, -1, 6, -1, 5, 4, 3, -1, 2, -1, 6, -1],
    leadVar: [7, -1, 4, -1, 6, -1, 3, -1, 2, -1, 4, -1, 1, -1, 0, -1],
    brassOst: [0, -1, -1, 4, 6, -1, -1, -1, 0, -1, -1, 2, 4, -1, -1, -1],
    snare: [0, 0, 0.28, 0, 0.65, 0, 0.22, 0.18, 0, 0.15, 0.32, 0, 0.7, 0, 0.35, 0.25],
    kick: [0.9, 0, 0, 0.5, 0, 0, 0.7, 0, 0.85, 0, 0, 0.45, 0, 0.3, 0.6, 0],
    radioChance: 0.18,
    leadWave: 'triangle',
    leadFilter: 1550,
    brassFilter: 720,
    percStyle: 'spooky',
  },
  // ── Seasonal: Lunar New Year ───────────────────────────────────────────────
  seasonal_lunar: {
    stepMs: 129, // 116 BPM
    rootMidi: 43, // G2
    scale: PENT_MAJ,
    progVerse: [0, 3, 2, 0],
    progBuild: [0, 2, 4, 3],
    progVar: [0, 4, 3, 2],
    leadVerse: [0, -1, 2, 3, 4, -1, 3, -1, 2, -1, 4, -1, 5, -1, 4, -1],
    leadBuild: [4, -1, 5, -1, 7, -1, 6, 5, 4, -1, 3, 2, 4, -1, 5, -1],
    leadVar: [7, -1, 5, 4, 3, -1, 4, -1, 5, -1, 4, 2, 3, -1, 0, -1],
    brassOst: [0, -1, 0, -1, 2, -1, 3, -1, 0, -1, 2, -1, 4, -1, 3, -1],
    snare: [0, 0, 0.55, 0, 0.8, 0, 0.4, 0.3, 0, 0.3, 0.55, 0, 0.85, 0.25, 0.5, 0.45],
    kick: [1, 0, 0, 0.7, 0, 0.5, 0.8, 0, 1, 0, 0.5, 0, 0.85, 0, 0.65, 0.4],
    radioChance: 0.08,
    leadWave: 'triangle',
    leadFilter: 2400,
    brassFilter: 1050,
    percStyle: 'taiko',
  },
};

export type RadioSpeaker = 'commander' | 'scout' | 'drone_op' | 'jtac' | 'ac130' | 'vtol' | 'vance' | 'kaelen';

const MUSIC_VOL_KEY = 'vanguard_music_vol';
const SFX_VOL_KEY = 'vanguard_sfx_vol';
const RADIO_COMMS_KEY = 'vanguard_radio_comms_enabled';

function loadVol(key: string, fallback: number): number {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const n = Number(raw);
    if (Number.isFinite(n)) return Math.max(0, Math.min(1, n));
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function saveVol(key: string, val: number) {
  try {
    window.localStorage.setItem(key, String(Math.round(val * 100) / 100));
  } catch {
    // ignore storage errors
  }
}

function loadBool(key: string, fallback: boolean): boolean {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function saveBool(key: string, val: boolean) {
  try {
    window.localStorage.setItem(key, val ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export class GameAudio {
  private ctx: AudioContext | null = null;
  public muted = false;
  public musicMuted = false;
  public radioCommsEnabled = loadBool(RADIO_COMMS_KEY, true);
  public musicVolume = loadVol(MUSIC_VOL_KEY, 0.65);
  public sfxVolume = loadVol(SFX_VOL_KEY, 0.8);
  private combatIntensity = false;
  private previewTrackId: MusicTrack | null = null;
  private currentTrack: MusicTrack | null = null;
  private lastShotTime = 0;
  private lastFlameTime = 0;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private masterMusicGain: GainNode | null = null;
  private buildLayerGain: GainNode | null = null;
  private combatLayerGain: GainNode | null = null;
  private sfxBusGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.noiseBuf || this.noiseBuf.sampleRate !== ctx.sampleRate) {
      const len = ctx.sampleRate;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }
    return this.noiseBuf;
  }

  private getSfxBus(ctx: AudioContext): GainNode {
    if (!this.sfxBusGain || this.sfxBusGain.context !== ctx) {
      this.sfxBusGain = ctx.createGain();
      this.sfxBusGain.gain.value = this.muted ? 0 : this.sfxVolume;
      this.sfxBusGain.connect(ctx.destination);
    }
    return this.sfxBusGain;
  }

  private ensureMusicBuses(ctx: AudioContext): {
    master: GainNode;
    build: GainNode;
    combat: GainNode;
  } {
    if (!this.masterMusicGain || this.masterMusicGain.context !== ctx) {
      const master = ctx.createGain();
      master.gain.value = this.muted || this.musicMuted ? 0 : this.musicVolume * 0.34;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3400;
      master.connect(lp);
      lp.connect(ctx.destination);

      const build = ctx.createGain();
      build.gain.value = 1.0;
      build.connect(master);

      const combat = ctx.createGain();
      combat.gain.value = this.combatIntensity ? 1.0 : 0.2;
      combat.connect(master);

      this.masterMusicGain = master;
      this.buildLayerGain = build;
      this.combatLayerGain = combat;
    }
    return {
      master: this.masterMusicGain,
      build: this.buildLayerGain!,
      combat: this.combatLayerGain!,
    };
  }

  public unlock() {
    this.ensureContext();
    const active = this.previewTrackId ?? this.currentTrack;
    if (active && !this.musicMuted && !this.muted && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  public getActiveTrack(): MusicTrack | null {
    return this.previewTrackId ?? this.currentTrack;
  }

  public getPreviewTrack(): MusicTrack | null {
    return this.previewTrackId;
  }

  public setMusicVolume(vol: number) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    saveVol(MUSIC_VOL_KEY, this.musicVolume);
    if (this.masterMusicGain && this.ctx) {
      this.masterMusicGain.gain.setTargetAtTime(
        this.muted || this.musicMuted ? 0 : this.musicVolume * 0.34,
        this.ctx.currentTime,
        0.05
      );
    }
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    saveVol(SFX_VOL_KEY, this.sfxVolume);
    if (this.sfxBusGain && this.ctx) {
      this.sfxBusGain.gain.setTargetAtTime(
        this.muted ? 0 : this.sfxVolume,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public setCombatIntensity(isCombat: boolean) {
    if (this.combatIntensity === isCombat) return;
    this.combatIntensity = isCombat;
    if (this.ctx && this.buildLayerGain && this.combatLayerGain) {
      const now = this.ctx.currentTime;
      const targetCombat = this.previewTrackId ? 1.0 : isCombat ? 1.0 : 0.14;
      const targetBuild = this.previewTrackId ? 0.9 : isCombat ? 0.85 : 1.0;
      this.combatLayerGain.gain.setTargetAtTime(targetCombat, now, 0.35);
      this.buildLayerGain.gain.setTargetAtTime(targetBuild, now, 0.35);
    }
  }

  public setMusicTrack(track: MusicTrack | null) {
    if (this.currentTrack === track && (this.musicTimer !== null || this.musicMuted || this.muted || this.previewTrackId)) {
      return;
    }
    this.currentTrack = track;
    if (this.previewTrackId) return; // keep preview playing until stopped
    this.musicStep = 0;
    if (!track || this.musicMuted || this.muted) {
      this.stopMusicLoop();
      return;
    }
    this.startMusicLoop();
  }

  public previewTrack(track: MusicTrack) {
    this.previewTrackId = track;
    this.musicMuted = false;
    this.muted = false;
    this.ensureContext();
    this.musicStep = 0;
    if (this.ctx) {
      const { master, build, combat } = this.ensureMusicBuses(this.ctx);
      const now = this.ctx.currentTime;
      master.gain.setTargetAtTime(this.musicVolume * 0.34, now, 0.06);
      build.gain.setTargetAtTime(0.92, now, 0.08);
      combat.gain.setTargetAtTime(1.0, now, 0.08);
    }
    this.startMusicLoop();
  }

  public stopPreview() {
    if (!this.previewTrackId) return;
    this.previewTrackId = null;
    this.musicStep = 0;
    if (this.ctx && this.buildLayerGain && this.combatLayerGain) {
      const now = this.ctx.currentTime;
      this.combatLayerGain.gain.setTargetAtTime(this.combatIntensity ? 1.0 : 0.14, now, 0.2);
      this.buildLayerGain.gain.setTargetAtTime(this.combatIntensity ? 0.85 : 1.0, now, 0.2);
    }
    if (this.currentTrack && !this.musicMuted && !this.muted) {
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  public setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    if (muted) {
      this.previewTrackId = null;
      this.stopMusicLoop();
    } else if (!this.muted && (this.previewTrackId ?? this.currentTrack)) {
      this.startMusicLoop();
    }
    if (this.masterMusicGain && this.ctx) {
      this.masterMusicGain.gain.setTargetAtTime(
        this.muted || this.musicMuted ? 0 : this.musicVolume * 0.34,
        this.ctx.currentTime,
        0.05
      );
    }
  }

  public stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public dispose() {
    this.setConvoyEngine(0);
    this.setVtolHum(0);
    this.stopMusicLoop();
    this.stopBaseAmbience();
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
  }


  // ── Command base ambience (walkable lobby): hum, radar ping, radio chatter, metallic footsteps ──
  private baseAmbience: {
    nodes: AudioScheduledSourceNode[];
    gain: GainNode;
    timer: number;
  } | null = null;
  private lastFootstepAt = 0;

  public startBaseAmbience() {
    if (this.baseAmbience) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 2.2); // sits beneath the music bed (music master is volume*0.34)
    gain.connect(bus);

    // Low electrical hum (two detuned sines + filtered air handling noise)
    const nodes: AudioScheduledSourceNode[] = [];
    for (const hz of [55, 82.6]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = hz;
      const g = ctx.createGain();
      g.gain.value = hz < 60 ? 0.05 : 0.022;
      osc.connect(g);
      g.connect(gain);
      osc.start();
      nodes.push(osc);
    }
    const air = ctx.createBufferSource();
    air.buffer = this.getNoiseBuffer(ctx);
    air.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const ag = ctx.createGain();
    ag.gain.value = 0.035;
    air.connect(lp);
    lp.connect(ag);
    ag.connect(gain);
    air.start();
    nodes.push(air);

    let tick = 0;
    const timer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted || this.sfxVolume <= 0.01) return;
      tick++;
      if (tick % 6 === 0) this.playRadarPing(gain);
      if (tick % 9 === 4) this.playRadioChatter(gain);
    }, 1000);
    this.baseAmbience = { nodes, gain, timer };
  }

  public stopBaseAmbience() {
    const amb = this.baseAmbience;
    if (!amb) return;
    this.baseAmbience = null;
    window.clearInterval(amb.timer);
    const ctx = this.ctx;
    if (ctx && ctx.state !== 'closed') {
      const t = ctx.currentTime;
      amb.gain.gain.cancelScheduledValues(t);
      amb.gain.gain.setValueAtTime(Math.max(0.0001, amb.gain.gain.value), t);
      amb.gain.gain.linearRampToValueAtTime(0.0001, t + 0.5);
      for (const n of amb.nodes) {
        try {
          n.stop(t + 0.55);
        } catch {
          /* already stopped */
        }
      }
    }
  }

  private playRadarPing(dest: AudioNode) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(1020, now + 0.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.05, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.95);
  }

  /** Distant, unintelligible radio squelch: short noise bursts through a narrow band, like a crackling net. */
  private playRadioChatter(dest: AudioNode) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const bursts = 3 + Math.floor(Math.random() * 3);
    let t = now;
    for (let i = 0; i < bursts; i++) {
      const len = 0.09 + Math.random() * 0.22;
      const ns = ctx.createBufferSource();
      ns.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1100 + Math.random() * 900;
      bp.Q.value = 4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.028, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      ns.connect(bp);
      bp.connect(g);
      g.connect(dest);
      ns.start(t, Math.random() * 0.5, len + 0.02);
      t += len + 0.05 + Math.random() * 0.12;
    }
    // closing squelch tone
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = 1500;
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.012, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(og);
    og.connect(dest);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  /** Metallic boot step on steel grating; `sprint` makes it a little sharper and louder. */
  public playLobbyFootstep(sprint = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastFootstepAt < 120) return;
    this.lastFootstepAt = nowMs;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const ns = ctx.createBufferSource();
    ns.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = (sprint ? 1900 : 1500) + Math.random() * 400;
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(sprint ? 0.07 : 0.045, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);
    ns.connect(bp);
    bp.connect(g);
    g.connect(bus);
    ns.start(now, Math.random() * 0.4, 0.09);

    // low thud + faint metal ring
    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(130, now);
    thud.frequency.exponentialRampToValueAtTime(60, now + 0.08);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(sprint ? 0.09 : 0.065, now);
    tg.gain.exponentialRampToValueAtTime(0.0008, now + 0.1);
    thud.connect(tg);
    tg.connect(bus);
    thud.start(now);
    thud.stop(now + 0.12);

    const ring = ctx.createOscillator();
    ring.type = 'triangle';
    ring.frequency.value = 2100 + Math.random() * 500;
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.008, now);
    rg.gain.exponentialRampToValueAtTime(0.0003, now + 0.12);
    ring.connect(rg);
    rg.connect(bus);
    ring.start(now);
    ring.stop(now + 0.13);
  }

  private startMusicLoop() {
    this.stopMusicLoop();
    const active = this.previewTrackId ?? this.currentTrack;
    if (!active || this.musicMuted || this.muted) return;
    const comp = COMPOSITIONS[active] ?? COMPOSITIONS.command;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || this.musicMuted) return;
      const track = this.previewTrackId ?? this.currentTrack;
      if (!track || !this.ctx || this.ctx.state !== 'running') return;
      this.playMusicStep(this.ctx, track, this.musicStep++);
    }, comp.stepMs);
  }

  private playSynthNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    filterHz = 1800,
    attack = 0.015,
    detune = 0
  ) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (detune) osc.detune.setValueAtTime(detune, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  private playBrassNote(ctx: AudioContext, dest: AudioNode, freq: number, dur: number, vol: number, filterHz: number) {
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq, now);
    osc1.detune.value = -5;
    osc2.detune.value = 5;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(180, filterHz * 0.45), now);
    filter.frequency.exponentialRampToValueAtTime(filterHz, now + Math.min(0.09, dur * 0.35));
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, filterHz * 0.55), now + dur);
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.045, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.04);
    osc2.stop(now + dur + 0.04);
  }

  private playFieldSnare(ctx: AudioContext, dest: AudioNode, intensity: number, style: TrackComposition['percStyle']) {
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = style === 'winter' ? 3200 : style === 'industrial' ? 1400 : style === 'taiko' ? 900 : 1950;
    bp.Q.value = style === 'winter' ? 1.5 : 0.9;
    const ng = ctx.createGain();
    const dur = style === 'taiko' ? 0.14 : style === 'winter' ? 0.055 : 0.085;
    ng.gain.setValueAtTime(intensity * (style === 'winter' ? 0.11 : 0.16), now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    noise.start(now, Math.random() * 0.5, dur + 0.02);

    // Drum shell body tone
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const bodyHz = style === 'taiko' ? 125 : style === 'industrial' ? 150 : 195;
    osc.frequency.setValueAtTime(bodyHz, now);
    osc.frequency.exponentialRampToValueAtTime(bodyHz * 0.55, now + 0.06);
    const og = ctx.createGain();
    og.gain.setValueAtTime(intensity * 0.12, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(og);
    og.connect(dest);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  private playFieldKick(ctx: AudioContext, dest: AudioNode, intensity: number, style: TrackComposition['percStyle']) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const startHz = style === 'taiko' ? 135 : style === 'naval' ? 95 : 120;
    const endHz = style === 'naval' ? 36 : 42;
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(endHz, now + (style === 'taiko' ? 0.24 : 0.16));
    const g = ctx.createGain();
    g.gain.setValueAtTime(intensity * 0.3, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (style === 'taiko' ? 0.28 : 0.19));
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  private playRadioTexture(ctx: AudioContext, dest: AudioNode) {
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, now);
    bp.frequency.setValueAtTime(1950, now + 0.09);
    bp.frequency.setValueAtTime(1250, now + 0.18);
    bp.Q.value = 3.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.02);
    g.gain.setValueAtTime(0.028, now + 0.11);
    g.gain.setValueAtTime(0.006, now + 0.14);
    g.gain.setValueAtTime(0.025, now + 0.19);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    noise.connect(bp);
    bp.connect(g);
    g.connect(dest);
    noise.start(now, Math.random() * 0.4, 0.3);
  }

  private playMusicStep(ctx: AudioContext, track: MusicTrack, step: number) {
    const comp = COMPOSITIONS[track] ?? COMPOSITIONS.command;
    const { build, combat } = this.ensureMusicBuses(ctx);
    const bar = Math.floor(step / 16);
    const barStep = step % 16;

    // Song form cycle: 14 bars = Intro (2) → Verse (4) → Build (4) → Variation (4)
    const formBar = bar % 14;
    let section: SongSection = 'intro';
    let secBar = 0;
    if (formBar < 2) {
      section = 'intro';
      secBar = formBar;
    } else if (formBar < 6) {
      section = 'verse';
      secBar = formBar - 2;
    } else if (formBar < 10) {
      section = 'build';
      secBar = formBar - 6;
    } else {
      section = 'variation';
      secBar = formBar - 10;
    }

    const prog =
      section === 'build' ? comp.progBuild : section === 'variation' ? comp.progVar : comp.progVerse;
    const chordDeg = prog[secBar % prog.length];
    const barDur = (comp.stepMs * 16) / 1000;
    const stepDur = comp.stepMs / 1000;

    // Subtle radio chatter squelch texture at selected bar transitions
    if (barStep === 0 && (secBar === 0 || Math.random() < comp.radioChance)) {
      if (Math.random() < 0.72) {
        this.playRadioTexture(ctx, build);
      }
    }

    // ── Build Layer (always audible; carries harmony, strings, pulse & low brass swells) ──
    if (barStep === 0) {
      // Strings ensemble pad chord (root + third + fifth)
      const rootHz = degToHz(comp.rootMidi, comp.scale, chordDeg, 1);
      const thirdHz = degToHz(comp.rootMidi, comp.scale, chordDeg + 2, 1);
      const fifthHz = degToHz(comp.rootMidi, comp.scale, chordDeg + 4, 1);
      const padVol = section === 'intro' ? 0.055 : section === 'build' ? 0.075 : 0.065;
      this.playSynthNote(ctx, build, rootHz, barDur * 1.05, 'triangle', padVol, 780, 0.22, -4);
      this.playSynthNote(ctx, build, thirdHz, barDur * 1.05, 'sine', padVol * 0.85, 860, 0.24, 3);
      this.playSynthNote(ctx, build, fifthHz, barDur * 1.05, 'triangle', padVol * 0.7, 940, 0.26, 5);

      // Low brass sustain on intro/build/variation downbeats
      if (section !== 'intro' || secBar === 0) {
        this.playBrassNote(ctx, build, degToHz(comp.rootMidi, comp.scale, chordDeg, 0), barDur * 0.72, 0.085, comp.brassFilter);
      }
    }

    // Subtle seasonal bell / gong color on downbeats
    if (barStep === 0 && comp.percStyle === 'spooky' && formBar % 2 === 0) {
      this.playSynthNote(ctx, build, degToHz(comp.rootMidi, comp.scale, chordDeg, 3), 1.4, 'sine', 0.07, 2600, 0.008);
    }
    if (barStep === 0 && comp.percStyle === 'taiko' && secBar === 0) {
      this.playSynthNote(ctx, build, degToHz(comp.rootMidi, comp.scale, 0, 2), 1.6, 'triangle', 0.08, 2200, 0.01);
      this.playSynthNote(ctx, build, degToHz(comp.rootMidi, comp.scale, 4, 2), 1.4, 'sine', 0.05, 2500, 0.01);
    }

    // Quiet field pulse in build layer so prep phase stays tense
    if (barStep === 0 || barStep === 8) {
      const bassHz = degToHz(comp.rootMidi, comp.scale, chordDeg, 0);
      this.playSynthNote(ctx, build, bassHz, stepDur * 4.5, 'triangle', 0.16, 460, 0.02);
    }
    if (barStep === 4 || barStep === 12) {
      this.playFieldSnare(ctx, build, 0.28, comp.percStyle);
    }

    // ── Combat Layer (crossfades in during active waves, boss & previews) ──
    const isIntroQuiet = section === 'intro' && secBar === 0;
    const kickHit = comp.kick[barStep];
    if (kickHit > 0 && (!isIntroQuiet || comp.isBoss)) {
      this.playFieldKick(ctx, combat, kickHit * (section === 'build' ? 1.12 : 1.0), comp.percStyle);
    }

    let snareHit = comp.snare[barStep];
    // Military snare roll pickup at end of Build bar 3 into Variation
    if (section === 'build' && secBar === 3 && barStep >= 12) {
      snareHit = 0.55 + (barStep - 12) * 0.12;
    }
    if (snareHit > 0 && !isIntroQuiet) {
      this.playFieldSnare(ctx, combat, snareHit * (comp.isLobby ? 0.55 : 1.0), comp.percStyle);
    }

    // Driving bassline / brass ostinato
    const ostDeg = comp.brassOst[barStep];
    if (ostDeg >= 0 && !isIntroQuiet) {
      const bFreq = degToHz(comp.rootMidi, comp.scale, chordDeg + ostDeg, 0);
      if (section === 'build' || section === 'variation' || comp.isBoss) {
        this.playBrassNote(ctx, combat, bFreq, stepDur * 1.9, comp.isBoss ? 0.13 : 0.09, comp.brassFilter);
      } else {
        this.playSynthNote(ctx, combat, bFreq, stepDur * 2.1, 'sawtooth', 0.11, 560, 0.01);
      }
    }

    // Melodic lead theme across Verse / Build / Variation
    if (section !== 'intro') {
      const leadArr =
        section === 'build' ? comp.leadBuild : section === 'variation' ? comp.leadVar : comp.leadVerse;
      const deg = leadArr[barStep];
      if (deg >= 0) {
        // Subtle second-pass harmony shift during variation bar 3
        const octShift = section === 'variation' && secBar >= 2 ? 2 : 1;
        const lFreq = degToHz(comp.rootMidi, comp.scale, deg + (secBar === 3 && section === 'variation' ? 1 : 0), octShift);
        const lDur = stepDur * (comp.isLobby ? 3.2 : 2.3);
        const lVol = comp.isLobby ? 0.09 : comp.isBoss ? 0.12 : 0.1;
        if (comp.isBoss || section === 'build') {
          this.playBrassNote(ctx, combat, lFreq, lDur, lVol, comp.leadFilter);
        } else {
          this.playSynthNote(ctx, combat, lFreq, lDur, comp.leadWave, lVol, comp.leadFilter, 0.02);
        }
        // Subtle fifth harmony in Variation
        if (section === 'variation' && barStep % 4 === 0) {
          const hFreq = degToHz(comp.rootMidi, comp.scale, deg + 2, octShift);
          this.playSynthNote(ctx, combat, hFreq, lDur, 'triangle', lVol * 0.55, comp.leadFilter * 0.85, 0.03);
        }
      }
    }

    // Subtle crisp metallic tick / cymbal shimmer on off-beats during combat
    if (section !== 'intro' && barStep % 2 === 1 && !comp.isLobby) {
      const now = ctx.currentTime;
      const ns = ctx.createBufferSource();
      ns.buffer = this.getNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = comp.percStyle === 'winter' ? 6800 : 5000;
      const ng = ctx.createGain();
      const tickVol = section === 'build' ? 0.055 : 0.035;
      ng.gain.setValueAtTime(tickVol, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
      ns.connect(hp);
      hp.connect(ng);
      ng.connect(combat);
      ns.start(now, Math.random() * 0.5, 0.032);
    }
  }

  // ── Military UI Foley (Radio Click, Metal Latch, Ink Stamp, Wave Warning) ──
  public playUiClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const ns = ctx.createBufferSource();
    ns.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2400;
    bp.Q.value = 2.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    ns.connect(bp);
    bp.connect(g);
    g.connect(bus);
    ns.start(now, Math.random() * 0.2, 0.032);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.025);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.05, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(og);
    og.connect(bus);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playUiLatch() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    [220, 410].forEach((hz, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      const t = now + i * 0.035;
      osc.frequency.setValueAtTime(hz, t);
      osc.frequency.exponentialRampToValueAtTime(hz * 0.6, t + 0.045);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1100;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.05, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(lp);
      lp.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.06);
    });
  }

  public playUiStamp() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(145, now);
    thump.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    thump.connect(g);
    g.connect(bus);
    thump.start(now);
    thump.stop(now + 0.18);

    const ns = ctx.createBufferSource();
    ns.buffer = this.getNoiseBuffer(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 880;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.11, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    ns.connect(lp);
    lp.connect(ng);
    ng.connect(bus);
    ns.start(now, Math.random() * 0.2, 0.1);
  }

  public playRadioWaveWarning() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    // Brief radio squelch + crisp dual alert tone
    const ns = ctx.createBufferSource();
    ns.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800;
    bp.Q.value = 2.0;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.055, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    ns.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    ns.start(now, 0.1, 0.1);

    [520, 660].forEach((hz, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      const t = now + 0.06 + i * 0.11;
      osc.frequency.setValueAtTime(hz, t);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.045, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(lp);
      lp.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  // ── Existing Combat SFX routed cleanly through sfxBus ──────────────────────
  public playGunshot(heavy = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    if (now - this.lastShotTime < (heavy ? 0.06 : 0.04)) return;
    this.lastShotTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = heavy ? 'sawtooth' : 'triangle';
    const base = heavy ? 135 : 230 + Math.random() * 45;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + (heavy ? 0.14 : 0.07));
    gain.gain.setValueAtTime(heavy ? 0.085 : 0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.16 : 0.08));
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + (heavy ? 0.17 : 0.09));

    const crackDur = heavy ? 0.08 : 0.045;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(heavy ? 950 : 1650 + Math.random() * 300, now);
    hp.Q.value = 0.8;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(heavy ? 0.07 : 0.032, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + crackDur);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(bus);
    noise.start(now, Math.random() * 0.4, crackDur + 0.01);
  }

  public playRocketLaunch() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.25);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  public playLockOnBeep() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    // Rapid dual tactical radar lock-on chirps rising into solid tone
    [0, 0.14, 0.28].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 2 ? 'square' : 'sine';
      const freq = i === 2 ? 1580 : 1180 + i * 160;
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(i === 2 ? 0.055 : 0.04, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + (i === 2 ? 0.18 : 0.08));
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + offset);
      osc.stop(now + offset + (i === 2 ? 0.19 : 0.09));
    });
  }

  public playShieldBash() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    // Heavy steel slam impact + sub-bass shockwave
    const sub = ctx.createOscillator();
    const sGain = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(175, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.24);
    sGain.gain.setValueAtTime(0.22, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    sub.connect(sGain);
    sGain.connect(bus);
    sub.start(now);
    sub.stop(now + 0.27);

    const clang = ctx.createOscillator();
    const cGain = ctx.createGain();
    clang.type = 'square';
    clang.frequency.setValueAtTime(420, now);
    clang.frequency.exponentialRampToValueAtTime(140, now + 0.12);
    cGain.gain.setValueAtTime(0.08, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    clang.connect(cGain);
    cGain.connect(bus);
    clang.start(now);
    clang.stop(now + 0.14);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, now);
    bp.Q.value = 1.6;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.11, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(bus);
    noise.start(now, Math.random() * 0.4, 0.17);
  }

  public playExplosion() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;

    const boom = ctx.createOscillator();
    const bGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(115, now);
    boom.frequency.exponentialRampToValueAtTime(28, now + 0.28);
    bGain.gain.setValueAtTime(0.14, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    boom.connect(bGain);
    bGain.connect(bus);
    boom.start(now);
    boom.stop(now + 0.31);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(75, now + 0.28);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    noise.start(now, Math.random() * 0.4, 0.3);
  }

  public playReloadLock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    [320, 560].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + i * 0.04 + 0.05);
      gain.gain.setValueAtTime(0.045, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.055);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.06);
    });
  }

  public playRailShot() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(960, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.34);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.37);
  }

  public playFlame() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    if (now - this.lastFlameTime < 0.14) return;
    this.lastFlameTime = now;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    noise.start(now, Math.random() * 0.4, 0.13);
  }

  public playPlace() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.12);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playUpgrade() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    [330, 440, 554.37].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.075, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.16);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.17);
    });
  }

  public playSell() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.06, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.14);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.15);
    });
  }

  public playWaveStart() {
    this.playRadioWaveWarning();
  }

  public playJetFlyby() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const dur = 1.65;
    const bufLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const t = i / bufLen;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(680, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.14, now + dur * 0.42);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    noise.start(now);
  }

  private vtolHum: { gain: GainNode; stop: () => void } | null = null;

  /** Turbine hover loop. Call every frame with 0..1; 0 shuts it down. */
  public setVtolHum(level: number) {
    if (level <= 0 || this.muted) {
      this.vtolHum?.stop();
      this.vtolHum = null;
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.vtolHum) {
      const gain = ctx.createGain();
      gain.gain.value = 0.001;
      gain.connect(this.getSfxBus(ctx));
      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);
      noise.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 320;
      band.Q.value = 0.8;
      noise.connect(band);
      band.connect(gain);
      const turbine = ctx.createOscillator();
      turbine.type = 'sawtooth';
      turbine.frequency.value = 74;
      const low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 260;
      turbine.connect(low);
      low.connect(gain);
      noise.start();
      turbine.start();
      this.vtolHum = {
        gain,
        stop: () => {
          noise.stop();
          turbine.stop();
          gain.disconnect();
        },
      };
    }
    this.vtolHum.gain.gain.setTargetAtTime(0.09 * Math.min(1, level), ctx.currentTime, 0.25);
  }

  private convoyEngine: { gain: GainNode; stop: () => void } | null = null;

  /** Twin-diesel armored Humvee convoy rumble + tire hiss loop. Call with 0..1; 0 stops it. */
  public setConvoyEngine(level: number) {
    if (level <= 0 || this.muted) {
      this.convoyEngine?.stop();
      this.convoyEngine = null;
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.convoyEngine) {
      const gain = ctx.createGain();
      gain.gain.value = 0.001;
      gain.connect(this.getSfxBus(ctx));

      // Low twin-diesel cylinder chug
      const oscA = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscA.frequency.value = 46;
      const oscB = ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.value = 92.5;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 11.5;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 4.2;
      lfo.connect(lfoGain);
      lfoGain.connect(oscA.frequency);
      lfoGain.connect(oscB.frequency);

      const engineLp = ctx.createBiquadFilter();
      engineLp.type = 'lowpass';
      engineLp.frequency.value = 165;
      oscA.connect(engineLp);
      oscB.connect(engineLp);
      engineLp.connect(gain);

      // Gravel/highway tire hiss bed
      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);
      noise.loop = true;
      const roadBp = ctx.createBiquadFilter();
      roadBp.type = 'bandpass';
      roadBp.frequency.value = 420;
      roadBp.Q.value = 0.7;
      const roadGain = ctx.createGain();
      roadGain.gain.value = 0.28;
      noise.connect(roadBp);
      roadBp.connect(roadGain);
      roadGain.connect(gain);

      oscA.start();
      oscB.start();
      lfo.start();
      noise.start();
      this.convoyEngine = {
        gain,
        stop: () => {
          try { oscA.stop(); oscB.stop(); lfo.stop(); noise.stop(); } catch { /* ignore */ }
          gain.disconnect();
        },
      };
    }
    this.convoyEngine.gain.gain.setTargetAtTime(0.11 * Math.min(1, level), ctx.currentTime, 0.22);
  }

  /** Crisp comedy head-slap SMACK SFX for the impatient Humvee driver easter egg. */
  public playHeadSlap() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // 1. Sharp skin-on-helmet slap transient (bandpass noise burst)
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650, t);
    bp.frequency.exponentialRampToValueAtTime(620, t + 0.085);
    bp.Q.value = 1.4;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(0.58, t + 0.004);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.getSfxBus(ctx));
    src.start(t);
    src.stop(t + 0.12);

    // 2. Comedy pop / smack pitch drop
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(88, t + 0.095);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.36, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(og);
    og.connect(this.getSfxBus(ctx));
    osc.start(t);
    osc.stop(t + 0.11);
  }

  /** MGSV-style iDroid digital hologram boot-up chirp & emitter sweep (~0.7s). */
  public playIdroidBoot() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const t = ctx.currentTime;

    // Mechanical emitter latch click
    const latch = ctx.createOscillator();
    latch.type = 'square';
    latch.frequency.setValueAtTime(620, t);
    latch.frequency.exponentialRampToValueAtTime(240, t + 0.045);
    const lg = ctx.createGain();
    lg.gain.setValueAtTime(0.09, t);
    lg.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    latch.connect(lg);
    lg.connect(bus);
    latch.start(t);
    latch.stop(t + 0.06);

    // Ascending digital hologram lock triad
    [740, 1108, 1480, 1760].forEach((hz, idx) => {
      const start = t + 0.06 + idx * 0.075;
      const osc = ctx.createOscillator();
      osc.type = idx === 3 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(hz, start);
      osc.frequency.exponentialRampToValueAtTime(hz * 1.06, start + 0.11);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(idx === 3 ? 0.085 : 0.065, start + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
      osc.connect(g);
      g.connect(bus);
      osc.start(start);
      osc.stop(start + 0.26);
    });

    // Subtle rising projection shimmer noise
    const ns = ctx.createBufferSource();
    ns.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, t + 0.14);
    bp.frequency.exponentialRampToValueAtTime(3400, t + 0.68);
    bp.Q.value = 3.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, t + 0.14);
    ng.gain.linearRampToValueAtTime(0.055, t + 0.34);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
    ns.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    ns.start(t + 0.14, Math.random() * 0.2, 0.62);
  }

  /** Filtered-noise multi-flap paper map unfold rustle & crease snaps (~0.9s). */
  public playPaperUnfold() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const t = ctx.currentTime;

    const rustles = [
      { off: 0.0, dur: 0.24, f0: 950, f1: 1850, vol: 0.22 },
      { off: 0.22, dur: 0.22, f0: 1200, f1: 2300, vol: 0.24 },
      { off: 0.48, dur: 0.26, f0: 1050, f1: 2100, vol: 0.26 },
      { off: 0.76, dur: 0.14, f0: 1650, f1: 900, vol: 0.14 },
    ];
    for (const r of rustles) {
      const start = t + r.off;
      const ns = ctx.createBufferSource();
      ns.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(r.f0, start);
      bp.frequency.exponentialRampToValueAtTime(r.f1, start + r.dur);
      bp.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(r.vol, start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, start + r.dur);
      ns.connect(bp);
      bp.connect(g);
      g.connect(bus);
      ns.start(start, Math.random() * 0.4, r.dur + 0.02);
    }

    // Soft brass pin/compass tap when flattened
    const tap = ctx.createOscillator();
    tap.type = 'sine';
    tap.frequency.setValueAtTime(1420, t + 0.84);
    tap.frequency.exponentialRampToValueAtTime(860, t + 0.91);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.045, t + 0.84);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.92);
    tap.connect(tg);
    tg.connect(bus);
    tap.start(t + 0.84);
    tap.stop(t + 0.94);
  }

  /** Falling-bomb whistle. */
  public playBombWhistle() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1500, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.65);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
    osc.connect(gain);
    gain.connect(this.getSfxBus(ctx));
    osc.start(now);
    osc.stop(now + 0.7);
  }

  public playFireworkBurst() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const pop = ctx.createOscillator();
    const pGain = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(220 + Math.random() * 140, now);
    pop.frequency.exponentialRampToValueAtTime(48, now + 0.16);
    pGain.gain.setValueAtTime(0.08, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    pop.connect(pGain);
    pGain.connect(bus);
    pop.start(now);
    pop.stop(now + 0.19);
  }

  public playVictoryFanfare() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    // Original brass & field snare victory stinger (D major resolution)
    const freqs = [293.66, 369.99, 440.0, 587.33]; // D4, F#4, A4, D5
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1400;
      const g = ctx.createGain();
      const t = now + i * 0.11;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.05);
      osc.connect(lp);
      lp.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 1.1);
    });
    // Final snare flam
    this.playFieldSnare(ctx, bus, 0.45, 'military');
    this.playUiStamp();
  }

  public playDefeatStinger() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    // Somber descending low brass taps (D minor)
    const freqs = [293.66, 261.63, 220.0, 146.83];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 640;
      const g = ctx.createGain();
      const t = now + i * 0.24;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      osc.connect(lp);
      lp.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.9);
    });
    this.playFieldKick(ctx, bus, 0.42, 'naval');
    this.playUiStamp();
  }

  public playHighNoonDraw() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const notes = [587.33, 440.0, 523.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t0 + 0.18);
      gain.gain.setValueAtTime(0.055, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.19);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t0);
      osc.stop(t0 + 0.2);
    });
  }

  public playBountyChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    [880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + i * 0.045;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.05, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.15);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t0);
      osc.stop(t0 + 0.16);
    });
  }

  public playShotgunBlast() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const boom = ctx.createOscillator();
    const bGain = ctx.createGain();
    boom.type = 'sawtooth';
    boom.frequency.setValueAtTime(160, now);
    boom.frequency.exponentialRampToValueAtTime(34, now + 0.22);
    bGain.gain.setValueAtTime(0.11, now);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    boom.connect(bGain);
    bGain.connect(bus);
    boom.start(now);
    boom.stop(now + 0.25);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(820, now);
    lp.Q.value = 0.65;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.12, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    noise.connect(lp);
    lp.connect(nGain);
    nGain.connect(bus);
    noise.start(now, Math.random() * 0.3, 0.2);
  }

  // ── Signature Weapon, Aircraft & Radio SFX (polyphony-guarded + ±6% pitch randomization) ──
  private sigCooldowns = new Map<string, number>();

  private canPlaySig(key: string, minGapSec: number): boolean {
    const now = this.ctx ? this.ctx.currentTime : 0;
    const prev = this.sigCooldowns.get(key) ?? -999;
    if (now - prev < minGapSec) return false;
    this.sigCooldowns.set(key, now);
    return true;
  }

  private randPitch(base: number): number {
    return base * (0.94 + Math.random() * 0.12);
  }

  /** Cobalt-9 Railgun: electromagnetic charge hum (110→240Hz) + supersonic plasma crack (1800→180Hz). */
  public playCobaltRailgun() {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('cobalt_rail', 0.09)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;

    const hum = ctx.createOscillator();
    const humGain = ctx.createGain();
    hum.type = 'sawtooth';
    hum.frequency.setValueAtTime(this.randPitch(110), now);
    hum.frequency.exponentialRampToValueAtTime(this.randPitch(240), now + 0.07);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(680, now);
    humGain.gain.setValueAtTime(0.001, now);
    humGain.gain.linearRampToValueAtTime(0.065, now + 0.03);
    humGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    hum.connect(lp);
    lp.connect(humGain);
    humGain.connect(bus);
    hum.start(now);
    hum.stop(now + 0.24);

    // Sub-sine body
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(this.randPitch(190), now + 0.03);
    sub.frequency.exponentialRampToValueAtTime(48, now + 0.29);
    subGain.gain.setValueAtTime(0.11, now + 0.03);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.31);
    sub.connect(subGain);
    subGain.connect(bus);
    sub.start(now + 0.03);
    sub.stop(now + 0.32);

    // Supersonic plasma crack
    const crack = ctx.createBufferSource();
    crack.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(this.randPitch(1800), now + 0.03);
    bp.frequency.exponentialRampToValueAtTime(180, now + 0.21);
    bp.Q.value = 1.4;
    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.12, now + 0.03);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    crack.connect(bp);
    bp.connect(cGain);
    cGain.connect(bus);
    crack.start(now + 0.03, Math.random() * 0.3, 0.21);
  }

  /** Headhunter Cryo-Cleaver: metallic whoosh (600→140Hz) + crystalline frost-shatter chime (2200Hz). */
  public playHeadhunterSlash(hitCount = 1) {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('hh_slash', 0.12)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;

    const whoosh = ctx.createBufferSource();
    whoosh.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(this.randPitch(600), now);
    bp.frequency.exponentialRampToValueAtTime(140, now + 0.18);
    bp.Q.value = 2.0;
    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.001, now);
    wg.gain.linearRampToValueAtTime(0.13, now + 0.04);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    whoosh.connect(bp);
    bp.connect(wg);
    wg.connect(bus);
    whoosh.start(now, Math.random() * 0.35, 0.22);

    if (hitCount > 0) {
      const bell = ctx.createOscillator();
      const bGain = ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(this.randPitch(2200), now + 0.045);
      bell.frequency.exponentialRampToValueAtTime(1750, now + 0.22);
      bGain.gain.setValueAtTime(Math.min(0.075, 0.045 + hitCount * 0.008), now + 0.045);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      bell.connect(bGain);
      bGain.connect(bus);
      bell.start(now + 0.045);
      bell.stop(now + 0.28);
    }
  }

  /** Supply Line Cargo Plane flyover: deep twin-prop drone (65–95Hz) panned left-to-right. */
  public playSupplyPlaneFlyover() {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('supply_plane', 0.8)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const dur = 3.2;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(this.randPitch(72), now);
    osc1.frequency.linearRampToValueAtTime(this.randPitch(92), now + dur * 0.45);
    osc1.frequency.linearRampToValueAtTime(this.randPitch(62), now + dur);
    osc2.frequency.setValueAtTime(this.randPitch(144), now);
    osc2.frequency.linearRampToValueAtTime(this.randPitch(124), now + dur);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.095, now + dur * 0.42);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(g);
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(-0.85, now);
      panner.pan.linearRampToValueAtTime(0.85, now + dur);
      g.connect(panner);
      panner.connect(bus);
    } else {
      g.connect(bus);
    }
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
  }

  /** Supply Line crate landing: muffled chute rustle + heavy thud (120→40Hz). */
  public playCrateLandingThud() {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('crate_thud', 0.25)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;

    const rustle = ctx.createBufferSource();
    rustle.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 780;
    bp.Q.value = 1.2;
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.055, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    rustle.connect(bp);
    bp.connect(rg);
    rg.connect(bus);
    rustle.start(now, Math.random() * 0.4, 0.18);

    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(this.randPitch(120), now + 0.03);
    thud.frequency.exponentialRampToValueAtTime(40, now + 0.24);
    tg.gain.setValueAtTime(0.18, now + 0.03);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    thud.connect(tg);
    tg.connect(bus);
    thud.start(now + 0.03);
    thud.stop(now + 0.28);
  }

  /** JTAC / Drone Operator PTT radio squelch: 1900Hz 40ms chirp + static burst. */
  public playRadioSquelch() {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('radio_squelch', 0.08)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;

    const beep = ctx.createOscillator();
    const bg = ctx.createGain();
    beep.type = 'square';
    beep.frequency.setValueAtTime(this.randPitch(1900), now);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    bg.gain.setValueAtTime(0.042, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
    beep.connect(lp);
    lp.connect(bg);
    bg.connect(bus);
    beep.start(now);
    beep.stop(now + 0.048);

    const ns = ctx.createBufferSource();
    ns.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1750;
    bp.Q.value = 2.6;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, now + 0.038);
    ng.gain.linearRampToValueAtTime(0.05, now + 0.052);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    ns.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    ns.start(now + 0.038, Math.random() * 0.4, 0.12);
  }

  /** Crisp tactical radio chirp (used for aviation tasking & convoy banter). */
  public playRadioChirp() {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('radio_chirp', 0.12)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(2120, now + 0.045);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  /** Marksman L6 Nuclear Shot: warning tone + massive sub-bass rumble (30–90Hz) + radiation crackle. */
  public playNuclearDetonation() {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('nuke_det', 0.5)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;

    const warn = ctx.createOscillator();
    const wg = ctx.createGain();
    warn.type = 'sawtooth';
    warn.frequency.setValueAtTime(520, now);
    warn.frequency.linearRampToValueAtTime(340, now + 0.22);
    const wlp = ctx.createBiquadFilter();
    wlp.type = 'lowpass';
    wlp.frequency.value = 1200;
    wg.gain.setValueAtTime(0.048, now);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    warn.connect(wlp);
    wlp.connect(wg);
    wg.connect(bus);
    warn.start(now);
    warn.stop(now + 0.26);

    const rumble = ctx.createOscillator();
    const rg = ctx.createGain();
    rumble.type = 'sine';
    rumble.frequency.setValueAtTime(90, now + 0.08);
    rumble.frequency.exponentialRampToValueAtTime(28, now + 1.05);
    rg.gain.setValueAtTime(0.24, now + 0.08);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    rumble.connect(rg);
    rg.connect(bus);
    rumble.start(now + 0.08);
    rumble.stop(now + 1.2);

    const staticNs = ctx.createBufferSource();
    staticNs.buffer = this.getNoiseBuffer(ctx);
    const sbp = ctx.createBiquadFilter();
    sbp.type = 'lowpass';
    sbp.frequency.setValueAtTime(920, now + 0.08);
    sbp.frequency.exponentialRampToValueAtTime(140, now + 1.1);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.16, now + 0.08);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 1.12);
    staticNs.connect(sbp);
    sbp.connect(sg);
    sg.connect(bus);
    staticNs.start(now + 0.08, Math.random() * 0.2, 1.08);
  }

  /** Mortar / Meltdown hollow tube launch thump. */
  public playMortarThump() {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('mortar_thump', 0.09)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.randPitch(190), now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.16);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Cascading cluster sub-munition pops. */
  public playClusterPops(count = 3) {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('cluster_pop', 0.18)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const n = Math.min(4, Math.max(1, count));
    for (let i = 0; i < n; i++) {
      const t = now + i * (0.055 + Math.random() * 0.04);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(this.randPitch(165), t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.14);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.16);
    }
  }

  /** Arbalist mechanical bowstring twang. */
  public playArbalistTwang() {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('arbalist_twang', 0.08)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.randPitch(420), now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.11);
    g.gain.setValueAtTime(0.075, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /** Sonic Soldier low resonant bass-pulse wave (80→35Hz) with subtle harmonic ring. */
  public playSonicPulse() {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('sonic_pulse', 0.12)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(this.randPitch(84), now);
    sub.frequency.exponentialRampToValueAtTime(35, now + 0.28);
    sg.gain.setValueAtTime(0.14, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    sub.connect(sg);
    sg.connect(bus);
    sub.start(now);
    sub.stop(now + 0.32);

    const ring = ctx.createOscillator();
    const rg = ctx.createGain();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(this.randPitch(340), now);
    ring.frequency.exponentialRampToValueAtTime(180, now + 0.24);
    rg.gain.setValueAtTime(0.032, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    ring.connect(rg);
    rg.connect(bus);
    ring.start(now);
    ring.stop(now + 0.28);
  }

  /** Snappy pistol pop + subtle brass shell clink (Contractor Auto-9 / Gunslinger). */
  public playPistolPop(suppressed = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.canPlaySig('pistol_pop', 0.045)) return;
    const bus = this.getSfxBus(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = suppressed ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(this.randPitch(suppressed ? 340 : 280), now);
    osc.frequency.exponentialRampToValueAtTime(suppressed ? 110 : 52, now + (suppressed ? 0.05 : 0.075));
    g.gain.setValueAtTime(suppressed ? 0.045 : 0.058, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (suppressed ? 0.055 : 0.08));
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.09);

    if (!suppressed && Math.random() < 0.38) {
      const clink = ctx.createOscillator();
      const cg = ctx.createGain();
      clink.type = 'sine';
      clink.frequency.setValueAtTime(this.randPitch(4100), now + 0.09);
      cg.gain.setValueAtTime(0.012, now + 0.09);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.125);
      clink.connect(cg);
      cg.connect(bus);
      clink.start(now + 0.09);
      clink.stop(now + 0.13);
    }
  }

  public setRadioCommsEnabled(enabled: boolean) {
    this.radioCommsEnabled = !!enabled;
    saveBool(RADIO_COMMS_KEY, this.radioCommsEnabled);
  }

  private getRadioContext(): { ctx: AudioContext; bus: GainNode } | null {
    if (!this.radioCommsEnabled || this.muted || this.sfxVolume <= 0.01) return null;
    const ctx = this.ensureContext();
    if (!ctx) return null;
    return { ctx, bus: this.getSfxBus(ctx) };
  }

  /** PTT opening squelch (1850Hz chirp + bandpass static hiss) plus speaker intro cue. */
  public playRadioOpen(speaker: RadioSpeaker) {
    const res = this.getRadioContext();
    if (!res) return;
    const { ctx, bus } = res;
    const now = ctx.currentTime;

    // Opening 1850Hz PTT chirp (35ms)
    const chirp = ctx.createOscillator();
    const cg = ctx.createGain();
    chirp.type = 'triangle';
    chirp.frequency.setValueAtTime(1850, now);
    chirp.frequency.exponentialRampToValueAtTime(1620, now + 0.035);
    cg.gain.setValueAtTime(0.055, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    chirp.connect(cg);
    cg.connect(bus);
    chirp.start(now);
    chirp.stop(now + 0.042);

    // Subtle bandpass static hiss underneath
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(speaker === 'scout' ? 1950 : 1450, now);
    bp.Q.value = speaker === 'scout' ? 2.4 : 3.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(speaker === 'scout' ? 0.035 : 0.022, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + (speaker === 'scout' ? 0.14 : 0.095));
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    noise.start(now, Math.random() * 0.4, speaker === 'scout' ? 0.15 : 0.11);

    // Speaker-specific intro signature
    if (speaker === 'commander') {
      // Deep double-beep intro
      [0, 0.058].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(i === 0 ? 410 : 340, now + 0.04 + offset);
        g.gain.setValueAtTime(0.042, now + 0.04 + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.08 + offset);
        osc.connect(g);
        g.connect(bus);
        osc.start(now + 0.04 + offset);
        osc.stop(now + 0.085 + offset);
      });
    } else if (speaker === 'drone_op') {
      // 1400Hz micro-arpeggio telemetry chirp
      [1400, 1760, 2120].forEach((hz, i) => {
        const t = now + 0.032 + i * 0.028;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, t);
        g.gain.setValueAtTime(0.036, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
        osc.connect(g);
        g.connect(bus);
        osc.start(t);
        osc.stop(t + 0.035);
      });
    } else if (speaker === 'jtac' || speaker === 'ac130' || speaker === 'vtol') {
      // Aviation triple-tone chime (880 -> 1175 -> 1568Hz)
      [880, 1175, 1568].forEach((hz, i) => {
        const t = now + 0.035 + i * 0.042;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, t);
        g.gain.setValueAtTime(0.038, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
        osc.connect(g);
        g.connect(bus);
        osc.start(t);
        osc.stop(t + 0.06);
      });

      // Soft 400Hz cockpit turbine hum bed
      const hum = ctx.createOscillator();
      const hg = ctx.createGain();
      hum.type = 'sawtooth';
      hum.frequency.setValueAtTime(speaker === 'ac130' ? 120 : 400, now);
      const lpf = ctx.createBiquadFilter();
      lpf.type = 'bandpass';
      lpf.frequency.value = 400;
      lpf.Q.value = 4.0;
      hg.gain.setValueAtTime(0.001, now);
      hg.gain.linearRampToValueAtTime(0.016, now + 0.05);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      hum.connect(lpf);
      lpf.connect(hg);
      hg.connect(bus);
      hum.start(now);
      hum.stop(now + 0.44);
    }
  }

  /** Distinct procedural voice-synth blip synced to typewriter characters. */
  public playRadioBlip(speaker: RadioSpeaker, charCode = 65) {
    const res = this.getRadioContext();
    if (!res) return;
    const { ctx, bus } = res;
    const now = ctx.currentTime;
    const norm = ((charCode % 13) / 12) - 0.5; // deterministic subtle inflection per character

    if (speaker === 'commander' || speaker === 'vance' || speaker === 'kaelen') {
      // Low-mid square/triangle (boss speakers sit slightly lower and grittier)
      const osc = ctx.createOscillator();
      const lpf = ctx.createBiquadFilter();
      const g = ctx.createGain();
      const pitchShift = speaker === 'vance' ? -18 : speaker === 'kaelen' ? -30 : 0;
      const baseHz = 155 + pitchShift + norm * 20 + (Math.random() - 0.5) * 18;
      osc.type = speaker === 'commander' ? (Math.random() < 0.4 ? 'square' : 'triangle') : 'sawtooth';
      osc.frequency.setValueAtTime(Math.max(105, Math.min(180, baseHz)), now);
      osc.frequency.linearRampToValueAtTime(Math.max(100, baseHz + (Math.random() - 0.5) * 26), now + 0.032);
      lpf.type = 'lowpass';
      lpf.frequency.value = speaker === 'commander' ? 920 : 720;
      g.gain.setValueAtTime(0.036, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
      osc.connect(lpf);
      lpf.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.04);
      return;
    }

    if (speaker === 'scout') {
      // Mid crisp triangle (210–265Hz, snappy jumps)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const baseHz = 236 + norm * 32 + (Math.random() - 0.5) * 24;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(Math.max(205, Math.min(272, baseHz)), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(195, baseHz + (Math.random() > 0.5 ? 24 : -20)), now + 0.022);
      g.gain.setValueAtTime(0.03, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.03);
      return;
    }

    if (speaker === 'drone_op') {
      // Higher clean digital sine/pulse (310–390Hz)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const baseHz = 350 + norm * 48 + (Math.random() - 0.5) * 28;
      osc.type = Math.random() < 0.35 ? 'square' : 'sine';
      osc.frequency.setValueAtTime(Math.max(305, Math.min(398, baseHz)), now);
      g.gain.setValueAtTime(0.022, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.027);
      return;
    }

    // JTAC / AC-130 / VTOL: bandpass-filtered cockpit synth (165–220Hz + subtle 400Hz hum harmonic)
    const osc = ctx.createOscillator();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    const baseHz = 192 + norm * 28 + (Math.random() - 0.5) * 20;
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(Math.max(162, Math.min(224, baseHz)), now);
    bp.type = 'bandpass';
    bp.frequency.value = speaker === 'ac130' ? 980 : 1250;
    bp.Q.value = 3.6;
    g.gain.setValueAtTime(0.038, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.029);
    osc.connect(bp);
    bp.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.032);

    if (Math.random() < 0.4) {
      const hum = ctx.createOscillator();
      const hg = ctx.createGain();
      hum.type = 'sine';
      hum.frequency.setValueAtTime(400, now);
      hg.gain.setValueAtTime(0.008, now);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      hum.connect(hg);
      hg.connect(bus);
      hum.start(now);
      hum.stop(now + 0.038);
    }
  }

  /** Closing squelch release (1100Hz -> 600Hz 25ms drop). */
  public playRadioClose(speaker: RadioSpeaker) {
    const res = this.getRadioContext();
    if (!res) return;
    const { ctx, bus } = res;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.025);
    g.gain.setValueAtTime(0.032, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.032);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = speaker === 'scout' ? 1800 : 1200;
    bp.Q.value = 3.0;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.016, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    noise.start(now, Math.random() * 0.4, 0.04);
  }
}

/** Synthesized driver/radio banter via Web Speech API (no-ops gracefully if muted or unavailable). */
export function speakConvoyBanter(
  text: string,
  role: 'driver' | 'radio',
  muted = false
): void {
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = role === 'driver' ? 1.12 : 1.04;
    u.pitch = role === 'driver' ? 0.88 : 1.18;
    u.volume = 0.72;
    synth.speak(u);
  } catch {
    // Graceful no-op on restricted webviews
  }
}

export function stopConvoyBanter(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

