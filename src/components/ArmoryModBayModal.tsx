import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { X, Lock, Check, Shield, Crosshair, Zap, Award } from 'lucide-react';
import { TOWER_MODS, TowerModDef, TowerModId, type ModBayTowerType, getModDef } from '../game/mods';
import { DAMAGE_TYPE_META } from '../game/combatRules';
import {
  createCobalt9Model,
  createShotgunnerModel,
  createStarbreakerModel,
  createVanguardMechModel,
  disposeObject3D,
} from '../game/models';
import { TOWER_CONFIGS } from '../game/types';

interface ArmoryModBayModalProps {
  towerType: ModBayTowerType;
  accountLevel: number;
  credits: number;
  towerKills: number;
  towerWins: number;
  unlockedMods: string[];
  equippedModId: string;
  onUnlockMod: (towerType: ModBayTowerType, modId: TowerModId) => boolean;
  onEquipMod: (towerType: ModBayTowerType, modId: TowerModId) => boolean;
  onClose: () => void;
}

export const ArmoryModBayModal: React.FC<ArmoryModBayModalProps> = ({
  towerType,
  accountLevel,
  credits,
  towerKills,
  towerWins,
  unlockedMods,
  equippedModId,
  onUnlockMod,
  onEquipMod,
  onClose,
}) => {
  const mods = TOWER_MODS[towerType];
  const [selectedModId, setSelectedModId] = useState<TowerModId>(
    (equippedModId as TowerModId) || 'default'
  );
  const [selectedLevel, setSelectedLevel] = useState(0);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modelRef = useRef<THREE.Object3D | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  const selectedMod: TowerModDef = getModDef(towerType, selectedModId);
  const isUnlocked = selectedMod.id === 'default' || unlockedMods.includes(selectedMod.id);
  const isEquipped = equippedModId === selectedMod.id;

  const activeLevelIdx = Math.min(selectedLevel, selectedMod.levels.length - 1);
  const activeRow = selectedMod.levels[activeLevelIdx];
  const defaultModRef = mods.find((m) => m.slot === 'default')!;
  const defaultRow = defaultModRef.levels[Math.min(activeLevelIdx, defaultModRef.levels.length - 1)];
  const activePellets = activeRow.pellets ?? 1;
  const activeBurst = activeRow.burst ?? 1;
  const defaultPellets = defaultRow.pellets ?? 1;
  const defaultBurst = defaultRow.burst ?? 1;
  const rawDps = activeRow.cooldown > 0 ? (activeRow.damage * activePellets * activeBurst) / activeRow.cooldown : activeRow.damage * activePellets * activeBurst;
  const dps = activePellets > 1 || activeBurst > 1 ? Math.round(rawDps * 100) / 100 : Math.round(rawDps);
  const defaultRawDps = defaultRow.cooldown > 0 ? (defaultRow.damage * defaultPellets * defaultBurst) / defaultRow.cooldown : defaultRow.damage * defaultPellets * defaultBurst;
  const isComparing = selectedMod.id !== 'default';
  const fmtDelta = (val: number, suffix = '', invertGood = false) => {
    if (!isComparing || Math.abs(val) < 0.001) return null;
    const rounded = Number.isInteger(val) ? val : Number(val.toFixed(2));
    const good = invertGood ? val < 0 : val > 0;
    return (
      <span className={`ml-1 text-[9px] font-mono font-bold ${good ? 'text-emerald-400' : 'text-rose-400'}`}>
        ({val > 0 ? `+${rounded}` : rounded}{suffix})
      </span>
    );
  };
  const dmgMeta = DAMAGE_TYPE_META[activeRow.damageType];

  const reqs = [
    { label: 'ACCOUNT LEVEL', cur: accountLevel, need: selectedMod.unlock.accountLevel, ok: accountLevel >= selectedMod.unlock.accountLevel },
    { label: `${TOWER_CONFIGS[towerType].name.toUpperCase()} KILLS`, cur: towerKills, need: selectedMod.unlock.kills, ok: towerKills >= selectedMod.unlock.kills },
    { label: 'MATCH WINS', cur: towerWins, need: selectedMod.unlock.wins, ok: towerWins >= selectedMod.unlock.wins },
    { label: 'CREDITS', cur: credits, need: selectedMod.unlock.credits, ok: credits >= selectedMod.unlock.credits },
  ];
  const canUnlock = !isUnlocked && reqs.every((r) => r.ok);

  // Switch selected level safely when switching mod branch
  const handleSelectMod = (id: TowerModId) => {
    setSelectedModId(id);
    setSelectedLevel(0);
  };

  // Mount live Three.js rotating turntable preview
  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    const width = Math.max(220, host.clientWidth || 300);
    const height = Math.max(240, host.clientHeight || 320);

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(4.2, 3.0, 5.8);
    camera.lookAt(0, 1.5, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 1.1);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(5, 8, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rim.position.set(-5, 4, -4);
    scene.add(rim);

    // Pedestal disc
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.95, 0.22, 32),
      new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.72, roughness: 0.28 })
    );
    disc.position.y = -0.11;
    scene.add(disc);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.82, 0.035, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.02;
    scene.add(ring);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (modelRef.current) {
        modelRef.current.rotation.y += 0.008;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      if (modelRef.current) {
        scene.remove(modelRef.current);
        disposeObject3D(modelRef.current);
        modelRef.current = null;
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      sceneRef.current = null;
    };
  }, []);

  // Swap 3D model when tower or mod branch changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (modelRef.current) {
      scene.remove(modelRef.current);
      disposeObject3D(modelRef.current);
      modelRef.current = null;
    }
    const rig =
      towerType === 'starbreaker'
        ? createStarbreakerModel(0, 0, selectedModId)
        : towerType === 'vanguard_mech'
        ? createVanguardMechModel(0, false, selectedModId)
        : towerType === 'shotgunner'
        ? createShotgunnerModel(activeLevelIdx, selectedModId)
        : createCobalt9Model(0, 0, selectedModId);
    const obj = rig.rootPivot;
    obj.rotation.y = -0.45;
    scene.add(obj);
    modelRef.current = obj;
  }, [towerType, selectedModId]);

  const defaultMod = mods.find((m) => m.slot === 'default')!;
  const branchA = mods.find((m) => m.slot === 'branch_a')!;
  const branchB = mods.find((m) => m.slot === 'branch_b')!;

  const renderNodeCard = (mod: TowerModDef) => {
    const nodeUnlocked = mod.id === 'default' || unlockedMods.includes(mod.id);
    const nodeEquipped = equippedModId === mod.id;
    const nodeSelected = selectedModId === mod.id;
    const meta = DAMAGE_TYPE_META[mod.damageType];
    return (
      <button
        key={mod.id}
        type="button"
        onClick={() => handleSelectMod(mod.id)}
        className={`w-full text-left border transition-all p-2.5 cursor-pointer relative ${
          nodeSelected
            ? 'border-sky-400 bg-sky-950/60 shadow-[0_0_16px_rgba(56,189,248,0.28)]'
            : nodeEquipped
            ? 'border-emerald-500/70 bg-emerald-950/35 hover:border-emerald-400'
            : 'border-zinc-700/80 bg-zinc-900/85 hover:border-zinc-500'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
            {mod.slot === 'default' ? 'DEFAULT' : mod.slot === 'branch_a' ? 'BRANCH A' : 'BRANCH B'}
          </span>
          {nodeEquipped ? (
            <span className="text-[9px] font-bold tracking-wider px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/50">
              EQUIPPED
            </span>
          ) : !nodeUnlocked ? (
            <Lock className="w-3.5 h-3.5 text-amber-400" />
          ) : (
            <Check className="w-3.5 h-3.5 text-sky-400" />
          )}
        </div>
        <div className="text-sm font-black tracking-wide text-zinc-100 uppercase leading-tight">
          {mod.name}
        </div>
        <div className="flex items-center justify-between gap-2 mt-1.5">
          <span
            className={`text-[9px] font-bold tracking-wider px-1.5 py-0.5 border uppercase ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
          <span className="text-[11px] font-mono text-amber-300 font-bold">
            ${mod.placeCost.toLocaleString()}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5">
      <div className="w-full max-w-6xl max-h-[92vh] bg-[#0b0f16] border border-sky-500/40 shadow-2xl flex flex-col overflow-hidden text-zinc-100">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-[#101724] border-b border-zinc-800">
          <div className="min-w-0">
            <div className="text-[10px] font-mono tracking-[0.25em] text-sky-400 uppercase">
              ARMORY // MOD BAY · {TOWER_CONFIGS[towerType].name.toUpperCase()}
            </div>
            <div className="text-xs text-zinc-400 truncate mt-0.5">
              Weapon Modification · One Per Tower · Locked In When The Match Starts.
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 p-1.5 border border-zinc-700 hover:border-zinc-400 text-zinc-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Panel Body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-y-auto">
          {/* LEFT: Live 3D Turntable */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-zinc-800 bg-gradient-to-b from-[#0e1624] to-[#080b10] flex flex-col">
            <div className="relative flex-1 min-h-[260px]" ref={mountRef}>
              {isEquipped && (
                <div className="absolute top-3 left-3 px-2 py-0.5 text-[10px] font-black tracking-widest uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/60">
                  EQUIPPED
                </div>
              )}
              <div className="absolute top-3 right-3 px-2 py-0.5 text-[10px] font-mono text-zinc-300 bg-black/50 border border-zinc-700">
                {selectedMod.shortLabel}
              </div>
            </div>
            <div className="p-4 border-t border-zinc-800/80 bg-[#0b1018]">
              <div className="text-base font-black tracking-wide uppercase text-white">
                {selectedMod.name}
              </div>
              <div className="text-xs font-semibold text-sky-300 mt-0.5">
                {selectedMod.tagline}
              </div>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                {selectedMod.summary}
              </p>
            </div>
          </div>

          {/* CENTER: Circuit Node Tree */}
          <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-zinc-800 p-4 flex flex-col justify-center bg-[#090d14]">
            <div className="text-[10px] font-mono tracking-[0.22em] text-zinc-500 uppercase mb-3 text-center">
              MODIFICATION TREE
            </div>
            {renderNodeCard(defaultMod)}
            {/* Circuit connector SVG */}
            <svg viewBox="0 0 200 44" className="w-full h-11 shrink-0" preserveAspectRatio="none">
              <path d="M100 0 V20 H50 V44" fill="none" stroke="#38bdf8" strokeWidth="2" strokeOpacity="0.6" />
              <path d="M100 0 V20 H150 V44" fill="none" stroke="#f59e0b" strokeWidth="2" strokeOpacity="0.6" />
              <circle cx="100" cy="20" r="3.5" fill="#38bdf8" />
            </svg>
            <div className="flex flex-col gap-2.5">
              {renderNodeCard(branchA)}
              {renderNodeCard(branchB)}
            </div>
          </div>

          {/* RIGHT: Obtainment Checklist + Interactive Level Preview + Field Data */}
          <div className="lg:col-span-5 p-4 flex flex-col gap-4 bg-[#0b0f16]">
            {/* Obtainment & Unlock */}
            <div className="border border-zinc-800 bg-zinc-900/50 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono tracking-[0.2em] text-zinc-400 uppercase flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-400" /> OBTAINMENT
                </span>
                <span className="text-[10px] font-mono text-zinc-500">
                  {selectedMod.unlimitedAmmo ? '∞ AMMO' : 'MAG FED'}
                </span>
              </div>
              {selectedMod.id === 'default' ? (
                <div className="text-xs text-emerald-300 font-semibold">
                  Base chassis unlocked automatically with {TOWER_CONFIGS[towerType].name}.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {reqs.map((r) => (
                    <div
                      key={r.label}
                      className={`px-2 py-1.5 border text-[11px] flex items-center justify-between gap-2 ${
                        r.ok
                          ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                          : 'border-zinc-700/80 bg-zinc-950/50 text-zinc-400'
                      }`}
                    >
                      <span className="truncate font-mono text-[9px] uppercase">{r.label}</span>
                      <span className="shrink-0 font-mono font-bold text-[10px]">
                        {r.cur.toLocaleString()}/{r.need.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3">
                {isEquipped ? (
                  <div className="w-full py-2 text-center text-xs font-black tracking-widest uppercase border border-emerald-500/60 bg-emerald-500/15 text-emerald-300">
                    EQUIPPED FOR DEPLOYMENT
                  </div>
                ) : isUnlocked ? (
                  <button
                    type="button"
                    onClick={() => onEquipMod(towerType, selectedMod.id)}
                    className="w-full py-2 text-xs font-black tracking-widest uppercase bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer transition"
                  >
                    EQUIP {selectedMod.name.toUpperCase()}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canUnlock}
                    onClick={() => onUnlockMod(towerType, selectedMod.id)}
                    className={`w-full py-2 text-xs font-black tracking-widest uppercase transition ${
                      canUnlock
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                        : 'bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed'
                    }`}
                  >
                    {canUnlock
                      ? `UNLOCK FOR $${selectedMod.unlock.credits.toLocaleString()} CR`
                      : 'REQUIREMENTS NOT MET'}
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Upgrade Path */}
            <div>
              <div className="text-[10px] font-mono tracking-[0.2em] text-sky-400 uppercase mb-1.5">
                UPGRADE PATH · TAP A LEVEL
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {selectedMod.levels.map((row, i) => (
                  <button
                    key={row.level}
                    type="button"
                    onClick={() => setSelectedLevel(i)}
                    className={`text-left px-2 py-1.5 border cursor-pointer transition ${
                      activeLevelIdx === i
                        ? 'border-sky-400 bg-sky-950/60 text-white'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px] font-mono">
                      <span>{i === 0 ? 'PLACED' : `LVL ${i}`}</span>
                      <span className="text-amber-300">${row.cost.toLocaleString()}</span>
                    </div>
                    <div className="text-[11px] font-bold truncate mt-0.5">{row.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Field Data */}
            <div className="border border-zinc-800 bg-zinc-950/70 p-3 mt-auto">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono tracking-[0.2em] text-zinc-400 uppercase">
                  FIELD DATA · {activeLevelIdx === 0 ? 'PLACED' : `LVL ${activeLevelIdx}`}
                </span>
                <span
                  className={`text-[10px] font-black tracking-wider px-2 py-0.5 border uppercase ${dmgMeta.badgeClass}`}
                >
                  {dmgMeta.label}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2 border border-zinc-800/80 bg-zinc-900/40">
                  <div className="text-[9px] font-mono text-zinc-500">COST</div>
                  <div className="text-sm font-black font-mono text-amber-300 flex items-baseline flex-wrap">
                    ${activeRow.cost.toLocaleString()}
                    {fmtDelta(activeRow.cost - defaultRow.cost, '', true)}
                  </div>
                </div>
                <div className="p-2 border border-zinc-800/80 bg-zinc-900/40">
                  <div className="text-[9px] font-mono text-zinc-500">
                    {activePellets > 1 ? `DMG (×${activePellets})` : 'DAMAGE'}
                  </div>
                  <div className="text-sm font-black font-mono text-white flex items-baseline flex-wrap">
                    {activeRow.damage.toLocaleString()}
                    {fmtDelta(activeRow.damage - defaultRow.damage)}
                  </div>
                </div>
                <div className="p-2 border border-zinc-800/80 bg-zinc-900/40">
                  <div className="text-[9px] font-mono text-zinc-500">EST. DPS</div>
                  <div className="text-sm font-black font-mono text-sky-300 flex items-baseline flex-wrap">
                    {dps.toLocaleString()}
                    {fmtDelta(Number((rawDps - defaultRawDps).toFixed(2)))}
                  </div>
                </div>
                <div className="p-2 border border-zinc-800/80 bg-zinc-900/40">
                  <div className="text-[9px] font-mono text-zinc-500">COOLDOWN</div>
                  <div className="text-sm font-black font-mono text-zinc-100 flex items-baseline flex-wrap">
                    {activeRow.cooldown.toFixed(2)}s
                    {fmtDelta(Number((activeRow.cooldown - defaultRow.cooldown).toFixed(2)), 's', true)}
                  </div>
                </div>
                <div className="p-2 border border-zinc-800/80 bg-zinc-900/40">
                  <div className="text-[9px] font-mono text-zinc-500">RANGE</div>
                  <div className="text-sm font-black font-mono text-zinc-100 flex items-baseline flex-wrap">
                    {activeRow.range}
                    {fmtDelta(activeRow.range - defaultRow.range)}
                  </div>
                </div>
                <div className="p-2 border border-zinc-800/80 bg-zinc-900/40">
                  <div className="text-[9px] font-mono text-zinc-500">PIERCE</div>
                  <div className="text-sm font-black font-mono text-emerald-300 flex items-baseline flex-wrap">
                    {activeRow.pierce <= 1 ? '1 (NONE)' : activeRow.pierce}
                    {fmtDelta(activeRow.pierce - defaultRow.pierce)}
                  </div>
                </div>
                {(activeRow.pellets !== undefined || activeRow.spreadDeg !== undefined || activeRow.burst !== undefined) && (
                  <>
                    <div className="p-2 border border-zinc-800/80 bg-zinc-900/40">
                      <div className="text-[9px] font-mono text-zinc-500">PELLETS</div>
                      <div className="text-sm font-black font-mono text-amber-200 flex items-baseline flex-wrap">
                        {activePellets}
                        {fmtDelta(activePellets - defaultPellets)}
                      </div>
                    </div>
                    <div className="p-2 border border-zinc-800/80 bg-zinc-900/40">
                      <div className="text-[9px] font-mono text-zinc-500">SPREAD</div>
                      <div className="text-sm font-black font-mono text-zinc-100 flex items-baseline flex-wrap">
                        {activeRow.spreadDeg ?? 0}°
                        {fmtDelta((activeRow.spreadDeg ?? 0) - (defaultRow.spreadDeg ?? 0), '°', true)}
                      </div>
                    </div>
                    <div className="p-2 border border-zinc-800/80 bg-zinc-900/40">
                      <div className="text-[9px] font-mono text-zinc-500">BURST</div>
                      <div className="text-sm font-black font-mono text-amber-300 flex items-baseline flex-wrap">
                        {activeBurst}
                        {isComparing && activeBurst > defaultBurst && (
                          <span className="ml-1 text-[9px] font-mono font-bold text-emerald-400">NEW</span>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-2 text-[10px] font-mono text-zinc-300">
                {activeRow.hidden && (
                  <span className="px-1.5 py-0.5 border border-purple-500/50 bg-purple-950/40 text-purple-200 flex items-center gap-1">
                    <Crosshair className="w-3 h-3" /> HIDDEN
                  </span>
                )}
                {activeRow.air && (
                  <span className="px-1.5 py-0.5 border border-sky-500/50 bg-sky-950/40 text-sky-200 flex items-center gap-1">
                    <Zap className="w-3 h-3" /> AIR {isComparing && !defaultRow.air ? '(NEW)' : ''}
                  </span>
                )}
                {(activeRow.poisonDps ?? 0) > 0 && (
                  <span className="px-1.5 py-0.5 border border-lime-500/60 bg-lime-950/45 text-lime-200">
                    POISON {activeRow.poisonDps}/s · {activeRow.poisonDuration}s {isComparing && !(defaultRow.poisonDps ?? 0) ? '(NEW)' : ''}
                  </span>
                )}
                {(activeRow.burnDps ?? 0) > 0 && (
                  <span className="px-1.5 py-0.5 border border-orange-500/60 bg-orange-950/45 text-orange-200">
                    BURN {activeRow.burnDps}/s · {activeRow.burnDuration}s
                  </span>
                )}
                <span className="px-1.5 py-0.5 border border-zinc-700 bg-zinc-900 text-zinc-300 flex items-center gap-1">
                  <Shield className="w-3 h-3" /> {activeRow.accuracy}% ACC
                </span>
                {activeRow.special && (
                  <span className="text-amber-200/90 font-sans text-[11px]">{activeRow.special}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
