import type { MusicTrack } from './audio';

export type GameEventAction = 'nightmare' | 'detour' | 'mire' | 'harbor' | 'void_cave';

export interface GameEventPalette {
  /** Matte panel background */
  surface: string;
  /** Painted border color */
  border: string;
  /** Muted accent stripe / header ink */
  accent: string;
  /** Crisp readable foreground ink */
  text: string;
  /** Button fill */
  ctaBg: string;
  /** Button label color */
  ctaText: string;
}

export interface GameEventDef {
  id: 'nightmare_campaign' | 'the_detour' | 'project_mire' | 'harbor_leviathan' | 'void_cave';
  code: string;
  name: string;
  dates: string;
  classification: string;
  subtitle: string;
  rewardSummary: string;
  waveLabel: string;
  trackId: MusicTrack;
  action: GameEventAction;
  colors: GameEventPalette;
}

/**
 * Single source of truth for all in-game special events.
 * Both the lobby Event Banner, the Events briefing tab, and event soundtrack selection
 * read directly from this list so adding a new event only requires one entry here.
 * Only events that actually exist and are playable in Vanguard TD are listed.
 */
export const GAME_EVENTS: GameEventDef[] = [
  {
    id: 'nightmare_campaign',
    code: 'OP-NM',
    name: 'Nightmare Campaign',
    dates: 'Active Campaign · Chapters I–IV',
    classification: 'Priority',
    subtitle: 'Four sequential chapters with stacked enemy modifiers and reduced supplies. Clear Chapter IV to unlock Harvester.',
    rewardSummary: 'Unlocks Harvester & Conqueror Badge',
    waveLabel: '4 Chapters',
    trackId: 'event_nightmare',
    action: 'nightmare',
    colors: {
      surface: '#241918',
      border: '#7d3b36',
      accent: '#b84b43',
      text: '#ede7d5',
      ctaBg: '#9e2a24',
      ctaText: '#f5f0e2',
    },
  },
  {
    id: 'the_detour',
    code: 'OP-DTR',
    name: 'The Detour',
    dates: 'Active Operation · Crash Corridor',
    classification: 'Hazardous',
    subtitle: 'Defend one wide breach corridor on a volcanic world using only your first 3 equipped towers while keeping O2 and thermals stable.',
    rewardSummary: 'Unlocks Meltdown · +1,200 CR',
    waveLabel: '12 Waves',
    trackId: 'event_detour',
    action: 'detour',
    colors: {
      surface: '#271e16',
      border: '#8e5d2c',
      accent: '#c98234',
      text: '#ede7d5',
      ctaBg: '#b87224',
      ctaText: '#14110c',
    },
  },
  {
    id: 'project_mire',
    code: 'OP-MIR',
    name: 'Project Mire',
    dates: 'Active Operation · Containment Zone',
    classification: 'Bio-Hazard',
    subtitle: 'Survive radioactive canyon swarms and Wave 18 full-map submersion. Protect the base with shields and collect boss drops.',
    rewardSummary: 'Unlocks Marksman & Mutagen Core',
    waveLabel: '25 Waves',
    trackId: 'event_mire',
    action: 'mire',
    colors: {
      surface: '#1b241b',
      border: '#4f6d4a',
      accent: '#7ea16b',
      text: '#ede7d5',
      ctaBg: '#4d6b42',
      ctaText: '#f2ede0',
    },
  },
  {
    id: 'harbor_leviathan',
    code: 'OP-LVI',
    name: 'Harbor Leviathan',
    dates: 'Active Operation · Shipping Dock',
    classification: 'Naval Threat',
    subtitle: 'Hold the harbor against naval raiders and bring down the Abyssal Leviathan dreadnought.',
    rewardSummary: 'Unlocks Leviathan · +1,200 CR',
    waveLabel: '10 Waves',
    trackId: 'event_harbor',
    action: 'harbor',
    colors: {
      surface: '#192126',
      border: '#4a6573',
      accent: '#7398ab',
      text: '#ede7d5',
      ctaBg: '#3c5a69',
      ctaText: '#f0ece1',
    },
  },
  {
    id: 'void_cave',
    code: 'OP-CAV',
    name: 'Missing Cave Anomaly',
    dates: 'Classified · Nightmare Ch. I Only',
    classification: 'Secret',
    subtitle: 'Search the north-east ridge of Desert Outpost in Nightmare Chapter I. Disturb the cave for 3× stronger hostiles and a boss showdown.',
    rewardSummary: 'Unlocks Void Miner · +1,000 CR',
    waveLabel: 'Ch. I Side-Op',
    trackId: 'event_void_cave',
    action: 'void_cave',
    colors: {
      surface: '#211c24',
      border: '#665370',
      accent: '#9a80a8',
      text: '#ede7d5',
      ctaBg: '#5e476b',
      ctaText: '#f2ede0',
    },
  },
];

export function getEventById(id: GameEventDef['id']): GameEventDef | undefined {
  return GAME_EVENTS.find((ev) => ev.id === id);
}

export function getEventTrack(id: GameEventDef['id']): MusicTrack {
  return getEventById(id)?.trackId ?? 'command';
}
