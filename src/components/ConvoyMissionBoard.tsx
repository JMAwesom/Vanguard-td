import React from 'react';
import { Check, Play } from 'lucide-react';
import { CHALLENGES, PlayerProfile, getChallengeLoadoutStatus } from '../game/profile';
import { DIFFICULTY_DEFINITIONS, MAP_DEFINITIONS, TIER6_UPGRADES, TOWER_CONFIGS } from '../game/types';

export type ConvoyEventId = 'detour' | 'project_mire' | 'harbor' | 'storm_surge';

const EVENTS: { id: ConvoyEventId; title: string; tag: string; boss: string; reward: string; desc: string }[] = [
  {
    id: 'detour' as const,
    title: 'DETOUR: STRANDED WORLD',
    tag: '13 WAVES · TWO ENDINGS',
    boss: 'ASTRAL SOVEREIGN (WING-TARGETABLE)',
    reward: 'Clean Escape unlocks MELTDOWN + 1,200 CR · Bad Ending badge only',
    desc: 'On-foot crash-landing survival event with Oxygen/Heat systems and Dropship repair stages.',
  },
  {
    id: 'project_mire' as const,
    title: 'PROJECT MIRE',
    tag: 'TOXIC FLOOD EVENT',
    boss: 'MIRE LEVIATHAN',
    reward: 'Unlocks MARKSMAN + Mutagen Core + 750 CR',
    desc: 'Endure toxic rising water levels across flooded lowlands. Hidden badge awarded for Sniper-only clears.',
  },
  {
    id: 'harbor' as const,
    title: 'HARBOR LEVIATHAN',
    tag: 'NAVAL SIEGE EVENT',
    boss: 'TYPHOON DREADNOUGHT',
    reward: 'Unlocks LEVIATHAN + 1,200 CR + Badge',
    desc: 'Defend the naval drydock against an amphibious hover-battleship with storm squalls.',
  },
  {
    id: 'storm_surge' as const,
    title: 'STORM SURGE / SUBMERGED',
    tag: 'FLASH FLOOD SURVIVAL',
    boss: 'SUBMERGED ASSAULT WAVE',
    reward: 'Bonus Credits & XP + Flood Tactics Mastery',
    desc: 'Rapidly rising coastal flood submerges ground lanes—deploy on cliffs, water, or Supply Truck decks.',
  },
];

const deployClass = (enabled: boolean) =>
  `flex min-h-[38px] w-full items-center justify-center gap-2 font-stencil text-xs font-extrabold uppercase tracking-[0.12em] ${
    enabled ? 'fob-btn-amber cursor-pointer' : 'border border-[#3d4d52] bg-[#131e21] text-[#6d7e82] cursor-not-allowed'
  }`;

const names = (types: (keyof typeof TOWER_CONFIGS)[]) => types.map((t) => TOWER_CONFIGS[t].name).join(', ');

export const ConvoyChallengeList: React.FC<{
  profile: PlayerProfile;
  disabled: boolean;
  onDeploy: (challengeId: string) => void;
}> = ({ profile, disabled, onDeploy }) => (
  <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
    {CHALLENGES.map((ch) => {
      const done = profile.completedChallenges.includes(ch.id) || profile.unlockedTier6.includes(ch.unlocksTower);
      const loadout = getChallengeLoadoutStatus(ch, profile);
      const locked = loadout.lockedTowers.length > 0;
      const swaps = loadout.missingTowers.length > 0 || loadout.restrictedTowers.length > 0;
      return (
        <div key={ch.id} className={`space-y-1.5 border p-2.5 ${done ? 'border-[#6d8e4e]/70 bg-[#14211a]' : 'border-[#25454b] bg-[#0d1c20]'}`}>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#f0ad42]">
                {DIFFICULTY_DEFINITIONS[ch.difficulty].name} · {MAP_DEFINITIONS[ch.mapId].name}
              </div>
              <h3 className="font-stencil text-sm font-extrabold tracking-[0.06em] text-white">{ch.name}</h3>
            </div>
            <div className="shrink-0 text-right font-mono text-[10px] font-bold text-[#9ec278]">
              +{ch.rewardCredits} CR
              {done && (
                <div className="flex items-center justify-end gap-1 text-[9px]">
                  <Check className="h-3 w-3" /> CLEARED
                </div>
              )}
            </div>
          </div>
          <p className="text-[11px] leading-snug text-[#c8dce0]">
            <span className="font-bold text-[#e8c682]">{ch.modifierName}:</span> {ch.modifierSummary}
          </p>
          <p className="font-mono text-[10px] text-[#7aa3ab]">
            Squad: {names(ch.allowedTowers)}
            {TIER6_UPGRADES[ch.unlocksTower]?.enabled ? ` · Unlocks ${TOWER_CONFIGS[ch.unlocksTower].name} Apex` : ''}
          </p>
          <button disabled={locked || disabled} onClick={() => onDeploy(ch.id)} className={deployClass(!locked && !disabled)}>
            <Play className="h-3.5 w-3.5 fill-current" />
            {locked ? `Unlock ${names(loadout.lockedTowers)}` : swaps ? 'Auto-equip & Deploy' : done ? 'Replay' : 'Deploy'}
          </button>
        </div>
      );
    })}
  </div>
);

export const ConvoyEventList: React.FC<{ disabled: boolean; onDeploy: (eventId: ConvoyEventId) => void }> = ({
  disabled,
  onDeploy,
}) => (
  <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
    {EVENTS.map((ev) => (
      <div key={ev.id} className="space-y-1.5 border border-[#25454b] bg-[#0d1c20] p-2.5">
        <div className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#7dd3fc]">{ev.tag}</div>
        <h3 className="font-stencil text-sm font-extrabold tracking-[0.06em] text-white">{ev.title}</h3>
        <p className="text-[11px] leading-snug text-[#c8dce0]">{ev.desc}</p>
        <div className="font-mono text-[10px] text-[#e8c682]">BOSS: {ev.boss}</div>
        <div className="font-mono text-[10px] text-[#9ec278]">{ev.reward}</div>
        <button disabled={disabled} onClick={() => onDeploy(ev.id)} className={deployClass(!disabled)}>
          <Play className="h-3.5 w-3.5 fill-current" />
          Deploy Event
        </button>
      </div>
    ))}
  </div>
);
