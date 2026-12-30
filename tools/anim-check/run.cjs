// Headless animation check: pose snaps (deg/frame), NaN quaternions, off-hand plant error. Seeded RNG => A/B comparable.
// Usage: npm run dev (other terminal), then: BASE_URL=http://localhost:5173 node tools/anim-check/run.cjs [on|off]
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 700, height: 500 } });
  const errs=[]; p.on('pageerror',x=>errs.push(x.message+' '+(x.stack||'').split('\n')[1]));
  await p.goto((process.env.BASE_URL || 'http://localhost:5173') + '/tools/anim-check/index.html');
  await p.waitForFunction('window.e',null,{timeout:120000});
  const MODE=process.argv[2]||'on'; // 'off' disables the hybrid motion layer for A/B comparison
   const r = await p.evaluate((MODE) => {
    if(MODE==='off'){window.e.rigMotionEndAll=()=>{}; window.e.rigMotionBeginAll=()=>{};}
    let sd=12345; Math.random=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}; const e=window.e, T=window.THREE;
    e.profile.equippedTowers=window.TYPES.slice(); e.profile.unlockedTowers=window.TYPES.slice();
    e.startGame('military_base','easy',true); cancelAnimationFrame(e.frameId); clearTimeout(e.frameId); e.scheduleNextFrame=()=>{}; e.cash=1e9;
    const used=[];
    for(const t of ['ranger','gunslinger','engineer','assassin','jtac','recon_sniper','marksman','headhunter','drone_operator','barracks','pmc_base','first_responders']){let ok=false; for(let z=-22;z<=22&&!ok;z+=1)for(let x=-32;x<=32&&!ok;x+=1){ if(used.some(u=>Math.hypot(u[0]-x,u[1]-z)<4.5))continue; if(!e.getPlacementCheck(t,x,z).ok)continue; e.tryPlaceTower(t,x,z);used.push([x,z]);ok=true;}}
    e.setSelectedBuild(null); e.setPaused(false); e.deployFx.clear();
    for(const t of e.towers.slice())for(let i=0;i<3;i++)e.upgradeTower(t.id,'top');
    for(let i=0;i<60;i++)e.stepSimulation(1/30,true);
    for(let w=0;w<5;w++)e.spawnSandboxWave();
    const stats={}, prev=new Map(); let nan=0, plantErr={n:0,sum:0,max:0}, deaths=0, sample=null;
    const gp=new T.Vector3(), hp=new T.Vector3(), mp=new T.Vector3();
    for(let i=0;i<1800;i++){
      if(i===700||i===1200)for(let w=0;w<3;w++)e.spawnSandboxWave();
      const ids=new Set(e.enemies.map(x=>x.id));
      e.stepSimulation(1/30,i%2!==0);
      for(const x of e.enemies)ids.delete(x.id); deaths+=ids.size;
      e.scene.updateMatrixWorld(true);
      const rigs=[]; for(const t of e.towers){const r=e.towerRigOf(t); if(r)rigs.push([t.type+t.id,r,t.aimState])}
      for(const u of e.units.slice(0,6)) if(!u.rig.isTank&&!u.rig.wheels) rigs.push([u.type+u.id,u.rig,u.aimState]);
      for(const [k,r,aim] of rigs){
        const s=(stats[k.replace(/\d+$/,'')]??={snap:0,part:''});
        for(const pn of ['leftArmPivot','rightArmPivot','weaponPivot','headPivot','torsoPivot']){
          const o=r[pn]; const a=o.quaternion.toArray(); if(!a.every(Number.isFinite))nan++;
          const pr=prev.get(k+pn); if(pr){const d=o.quaternion.angleTo(pr)*57.3; if(d>s.snap){s.snap=Math.round(d);s.part=pn;s.at=i; const tw=e.towers.find(t=>t.type+t.id===k); if(tw){s.aim=tw.aimState;s.rel=tw.reloading;s.cd=+tw.cooldown.toFixed(2)}}} prev.set(k+pn,o.quaternion.clone());
        }
        if(r.weaponKind==='two_handed'&&aim!=='idle'){ // left hand tip vs foregrip
          const gz=Math.min(0.9,Math.max(0.28,r.muzzlePoint.position.z*0.5));
          gp.set(0,0,gz); r.weaponPivot.localToWorld(gp);
          hp.set(0,-0.66,0); r.leftArmPivot.localToWorld(hp);
          const sc=r.rootPivot.scale.y||1; const d=gp.distanceTo(hp)/sc; plantErr.n++; plantErr.sum+=d; plantErr.max=Math.max(plantErr.max,d);
        }
      }
    }
    // death sample: kill an enemy and step
    const en=e.enemies.find(x=>x.hp>0&&!x.rig.rotors&&!x.rig.wheels);
    let deathInfo=null;
    if(en){ en.hitFromYaw=en.rig.rootPivot.rotation.y; en.hp=0; for(let i=0;i<6;i++)e.stepSimulation(1/30,true); const act=e.deathFx.active; const d=act.find(x=>x.root===en.rig.rootPivot); 
      const track=[]; for(let i=0;i<40;i++){e.stepSimulation(1/30,true); if(i%8===0){const q=en.rig.rootPivot.quaternion; track.push([+en.rig.rootPivot.position.y.toFixed(2),+q.x.toFixed(2),+q.z.toFixed(2),+en.rig.leftLegPivot.rotation.x.toFixed(2)])}}
      deathInfo={hasRig:!!(d&&d.rig),track};}
    const bad=Object.fromEntries(Object.entries(stats).filter(([,s])=>s.snap>=25));
    return {nan,deaths,plant:{n:plantErr.n,avg:+(plantErr.sum/Math.max(1,plantErr.n)).toFixed(3),max:+plantErr.max.toFixed(3)},bad,allSnaps:Object.fromEntries(Object.entries(stats).map(([k,s])=>[k,s.snap])),deathInfo};
  }, MODE);
  console.log(MODE, JSON.stringify(r)); console.log(errs.slice(0,5));
  await b.close();
})();
