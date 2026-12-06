// ---------------- LVX runtime: build hook, camera, checkpoints, respawn, finish, bot, art export ----------------
(function(){
const LV=window.LVX;
LV.def=(key,o)=>{ LV.defs[key]=o; };
function L0(idx){ return (typeof LEVELS!=='undefined'&&LEVELS[idx!=null?idx:Game.levelIdx])||null; }
function isLV(idx){ const L=L0(idx); return !!(L&&L.lvx&&LV.defs[keyOf2(L)]); }
function keyOf2(L){ return L.name.slice(0,3); }
LV.isLV=isLV;

LV.build=function(L){ const key=keyOf2(L), def=LV.defs[key]; LV.on=true; LV.key=key; LV.L=Object.assign({},L,{theme:def.theme||L.theme});
  Object.assign(LV,{route:[],zones:[],pieces:[],walk:[],meshes:[],fallback:[],kitSwaps:[],solids:new Set(),cps:[],goal:null,told:{},t:0,lastY:0,dying:false,zone:null,artOn:false,cpCur:null});
  LV.hzClear(); World.sideLimit=1e4; World.length=400;
  const before=new Set(World.root.children);
  const B=LV.Builder(LV.L); def.build(B,LV.L);
  if(LV.goal) addGoalAt(-LV.goal.z,LV.goal.top); try{ LV.placeBonus&&LV.placeBonus(); }catch(e){ console.warn('[LVX] bonus',e); } try{ LV.dressObs&&LV.dressObs(); }catch(e){ console.warn('[LVX] obs',e); }
  Game.hintQueue=[];
  LV.keep=new Set(World.root.children.filter(c=>!before.has(c)));
  LV.bounds=LV.walk.reduce((b,w)=>({x0:Math.min(b.x0,w.x0),x1:Math.max(b.x1,w.x1),z0:Math.min(b.z0,w.z0),z1:Math.max(b.z1,w.z1),y0:Math.min(b.y0,w.top),y1:Math.max(b.y1,w.yTop)}),{x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,y0:1e9,y1:-1e9});
  try{ LV.deepen(); }catch(e){ console.warn('[LVX] deepen',e); }
  LV.overlaps=[]; for(let i=0;i<LV.walk.length;i++) for(let j=i+2;j<LV.walk.length;j++){ const a=LV.walk[i], b=LV.walk[j]; if(a.x0<b.x1-.05&&b.x0<a.x1-.05&&a.z0<b.z1-.05&&b.z0<a.z1-.05&&Math.abs(a.top-b.top)<4.6) LV.overlaps.push([i,j,+a.top.toFixed(1),+b.top.toFixed(1)]); }
  if(LV.overlaps.length) console.warn('[LVX] overlapping walkways',key,JSON.stringify(LV.overlaps.slice(0,8)));
  if(def.dress) try{ def.dress(B,LV.L); }catch(e){ console.warn('[LVX] dress',e); }
  ART.want=key; LV.ART.cur=null;
  LV.artLoad=LV.artLoad||null; };
const ART=LV.ART;

// ---------------- solid rock: static platform colliders reach down as far as their Blender rock pillar (level floor, or 4.4 m above a
// walkway underneath — the same rule as level_art.py), so you can't fall or walk into the side of a pillar. Decks and clouds stay thin.
LV.deepen=function(){ const th=LV.L.theme, D=Object.assign({},(LV.DRESS&&(LV.DRESS[th]||LV.DRESS.jungle))||{},LV.L.dressSpec||{}); if(D.float||th==='sky') return;
  const FY=LV.bounds.y0-(D.drop==null?12:D.drop);
  for(const p of LV.pieces){ if(p.t!=='plat'||!p.solid||p.kind==='deck'||p.kind==='cloud') continue;
    let bottom=FY-1; const below=LV.walk.filter(w=>w.yTop<p.top-.5&&w.x1>p.x0-.3&&w.x0<p.x1+.3&&w.z1>p.z0-.3&&w.z0<p.z1+.3);
    if(below.length){ bottom=Math.max(...below.map(w=>w.yTop))+4.4; if(bottom>=p.top-1) continue; }
    const s=p.solid, top=s.c.y+s.h.y, old=2*s.h.y; if(bottom>=top-old) continue;
    s.h.y=(top-bottom)/2; s.c.y=top-s.h.y; if(s.mesh&&s.mesh.position!==s.c&&!s.mesh.children.length) s.mesh.position.y=s.c.y; } };
// ---------------- camera: side view on east/west paths, behind view on north paths ----------------
const RIG={ side:{r:13.5,h:3.6,lookH:2.0,ahead:0,lead:5}, behind:{r:9.5,h:5.2,lookH:1.4,ahead:7,lead:0}, climb:{r:14.5,h:4.6,lookH:3.4,ahead:0,lead:0} };
const cam={r:9,h:4,lookH:2,ahead:4,lead:0,ax:0,ay:0,az:0,init:false};
function zoneAt(p){ let best=null,bd=1e9; for(const z of LV.zones){ if(p.x<z.x0-.6||p.x>z.x1+.6||p.z<z.z0-.6||p.z>z.z1+.6) continue; const d=Math.abs(p.y-z.y); if(d<bd&&d<2.5){ bd=d; best=z; } } return best; }
function rigFor(z){ if(!z) return RIG.behind; const base=z.cam&&z.cam.mode?RIG[z.cam.mode]:(z.dir==='N'?RIG.behind:RIG.side); const r=Object.assign({},base,z.cam||{});
  if(z.dir==='E'&&!(z.cam&&z.cam.lead!=null)) r.lead=Math.abs(base.lead); if(z.dir==='W'&&!(z.cam&&z.cam.lead!=null)) r.lead=-Math.abs(base.lead); return r; }
LV.camUpdate=function(dt){ const p=Player.pos;
  if(LV.debugCam){ camera.position.copy(LV.debugCam.pos); camera.lookAt(LV.debugCam.look); return; }
  if(Player.grounded||!LV.zone){ const z=zoneAt(p); if(z) LV.zone=z; }
  const R=rigFor(LV.zone);
  if(!cam.init){ Object.assign(cam,R,{ax:p.x,ay:p.y,az:p.z,init:true}); }
  const kp=1-Math.exp(-dt*2.0); ['r','h','ahead','lookH','lead'].forEach(n=>cam[n]+=(R[n]-cam[n])*kp);
  cam.ax+=(p.x-cam.ax)*(1-Math.exp(-dt*8)); cam.az+=(p.z-cam.az)*(1-Math.exp(-dt*6)); cam.ay+=(p.y-cam.ay)*(1-Math.exp(-dt*(Player.grounded?5:2.2)));
  if(p.y<cam.ay-3) cam.ay=p.y+3; if(p.y>cam.ay+3.5) cam.ay=p.y-3.5;
  camera.position.set(cam.ax+cam.lead,cam.ay+cam.h,cam.az+cam.r);
  if(Game.shake>0){ const s=Game.shake*.45; camera.position.x+=(Math.random()-.5)*2*s; camera.position.y+=(Math.random()-.5)*2*s; }
  camera.lookAt(cam.ax+cam.lead,cam.ay+cam.lookH,cam.az-cam.ahead); };
LV.snapCam=()=>{ cam.init=false; };

// ---------------- checkpoints, finish, falls ----------------
function cpTick(){ const p=Player.pos; LV.cps.forEach((c,i)=>{ if(c.hit) return; if(Math.hypot(p.x-c.x,p.z-c.z)<2.2&&Math.abs(p.y-c.top)<1.2&&Player.grounded){ c.hit=true; LV.cpCur=c; if(c.crate&&!c.crate.broken){ try{ breakCrate(c.crate,true); }catch(_){} } } }); }
LV.atExit=()=>{ const g=LV.goal; if(!g) return false; const p=Player.pos; return Math.hypot(p.x-g.x,p.z-g.z)<2.4&&Math.abs(p.y-g.top)<1.5; };
const _ab=window.RR_arenaBlocks; window.RR_arenaBlocks=function(){ if(LV.on) return !LV.atExit(); return _ab?_ab():false; };
function fallTick(){ const P=Player, p=P.pos; if(P.grounded&&P.standingOn) LV.lastY=p.y;
  if(!LV.dying&&!P.dead&&!P.grounded&&(p.y<LV.lastY-7.8||p.y<LV.bounds.y0-10)){ LV.dying=true; Game.fallDeath(); } }

// ---------------- hooks into the game ----------------
const _bl=buildLevel; buildLevel=function(idx){ LV.on=isLV(idx);
  // the old RR45 corridor plan (darts, pistons, clouds, beats, lava, dark, padSink, arena lock-ins…) must not touch LVX levels
  const PL=(window.RR44&&RR44.x45&&RR44.x45.PLAN)||null, pk=LV.on&&L0(idx)?keyOf2(L0(idx)):null, saved=PL&&pk?PL[pk]:undefined; if(PL&&pk) PL[pk]={};
  let r; try{ r=_bl.apply(this,arguments); } finally { if(PL&&pk){ if(saved===undefined) delete PL[pk]; else PL[pk]=saved; } } try{ LV.setDark&&LV.setDark(LV.on&&!!(LV.defs[LV.key]||{}).dark); }catch(e){} try{ (LV.envHidden||[]).forEach(o=>o.visible=true); LV.envHidden=[]; if(LV.on){ const env=scene.getObjectByName('RR44_ENVIRONMENT'); env&&env.children.forEach(o=>{ if(o.isMesh&&o.visible&&o.material&&o.material.type==='MeshStandardMaterial'){ o.visible=false; LV.envHidden.push(o); } }); const th=LV.L&&LV.L.theme, DD=Object.assign({},(LV.DRESS&&(LV.DRESS[th]||LV.DRESS.jungle))||{},(LV.L&&LV.L.dressSpec)||{}); if(!DD.float&&th!=='sky') env&&env.children.forEach(o=>{ const u=o.isMesh&&o.visible&&o.material&&o.material.uniforms; if(u&&u.alpha&&u.mode&&o.geometry&&o.geometry.type==='PlaneGeometry'){ o.visible=false; LV.envHidden.push(o); } }); /* corridor mist layers sit at fixed heights above the LVX floor and drown its props */ } }catch(e){} /* the corridor terrain (dunes/ridges along x=0) cuts into LVX levels; LVX art has its own floor + backdrop */ try{ LV.setMood&&LV.setMood(null); LV.moodCur=null; LV.moodPending=LV.on?((LV.defs[LV.key]||{}).mood||null):null; }catch(e){ console.warn("[LVX] mood",e); } if(!LV.on) return r;
  try{ const keep=LV.keep; if(World.goal&&World.goal.mesh){ keep.add(World.goal.mesh); World.goal.mesh.position.set(LV.goal.x,LV.goal.top,LV.goal.z); World.goal.z=LV.goal.z; }
    (World.crates||[]).forEach(c=>c.mesh&&keep.add(c.mesh)); (World.collectibles||[]).forEach(c=>c.mesh&&keep.add(c.mesh));
    World.root.children.slice().forEach(ch=>{ if(!keep.has(ch)&&!(ch.isInstancedMesh&&ch.userData.rr44&&!ch.userData.rr45)) World.root.remove(ch); });
    World.solids=World.solids.filter(s=>s.lvx||(World.crates||[]).some(c=>c.solid===s));
    ['decos','bgAnims','hazards','enemies','movers','triggers','killZones','bonusZones'].forEach(k=>{ if(Array.isArray(World[k])) World[k]=World[k].filter(o=>{ const m=o&&(o.mesh||o.m||o.g||o.group); return m&&keep.has(m); }); });
    World.chase=null; World.sideLimit=1e4;
    try{ LV.dressAuto&&LV.dressAuto(); }catch(e){ console.warn('[LVX] dress',e); } const key=LV.key; LV.artLoadFn(key,sc=>{ if(LV.on&&LV.key===key) LV.artApply(sc); });
  }catch(e){ console.warn('[LVX] cleanup',e); }
  return r; };
if(window.RR44&&RR44.fixLevel){ const f=RR44.fixLevel; RR44.fixLevel=function(idx){ if(isLV(idx)) return; return f.apply(this,arguments); }; }
if(window.RR44&&RR44.levelDesign){ const f=RR44.levelDesign; RR44.levelDesign=function(idx){ if(isLV(idx)) return; return f.apply(this,arguments); }; }
if(typeof startFlyover==='function'){ const f=startFlyover; startFlyover=function(){ if(LV.on) return; return f.apply(this,arguments); }; }
if(typeof lateralLimit==='function'){ const f=lateralLimit; lateralLimit=function(){ if(LV.on) return 1e4; return f.apply(this,arguments); }; }
if(typeof hasSupportAt==='function'){ const f=hasSupportAt; hasSupportAt=function(){ if(LV.on) return true; return f.apply(this,arguments); }; }
const _bcl=buildCampaignLevel; buildCampaignLevel=function(idx,L){ if(L&&L.lvx&&LV.defs[keyOf2(L)]) return LV.build(L); return _bcl.apply(this,arguments); };
const _uc=updateCamera; updateCamera=function(dt){ const r=_uc.apply(this,arguments); if(LV.on&&Game.state==='play'){ if(LV.moodPending){ LV.moodCur=LV.moodPending; LV.moodPending=null; LV.moodSig=null; } if(LV.moodCur&&LV.moodSigNow()!==LV.moodSig){ try{ LV.moodSaved=null; LV.setMood(LV.moodCur); LV.moodSig=LV.moodSigNow(); }catch(e){} } try{ LV.hzTick(dt); cpTick(); fallTick(); }catch(e){ console.warn('[LVX] tick',e); } }
  if(LV.on&&(Game.state==='play'||Game.state==='complete')) LV.camUpdate(dt); return r; };
// sideways touch-stick damping workaround (as GB13): the engine damps vel.x when no left/right KEY is held
const _up=updatePlayer; updatePlayer=function(dt){ if(!LV.on) return _up.apply(this,arguments); const l=Input.left, r=Input.right; if(Math.abs(Input.ax||0)>.18){ Input.left=null; Input.right=null; } const res=_up.apply(this,arguments); Input.left=l; Input.right=r; return res; };
/* edge guard (owner: "make it more difficult to fall off"): on LVX levels walking/running off a ledge into a deadly drop is blocked,
   you slide along the edge instead. Jumps, conveyors, crumbling/blinking/sinking tiles and drops onto a platform <= 7.6 m below are not touched.
   Landing grace is wider too (RR_LEDGE: a jump that lands with the centre up to .34 m past an edge still lands). */
LV.edgeGuard=true;
LV.supportBelow=(x,z,top,depth,skip)=>{ for(const s of World.solids){ if(s===skip) continue; if(s.kind!=="plat"&&s.kind!=="crate"&&s.kind!=="falling") continue; const t=s.c.y+s.h.y; if(t>top+.05||t<top-depth) continue;
  if(Math.abs(x-s.c.x)<=s.h.x+.2&&Math.abs(z-s.c.z)<=s.h.z+.2) return true; } return false; };
{ const _ug=updatePlayer; updatePlayer=function(dt){ if(!LV.on) return _ug.apply(this,arguments);
  const P=Player, g0=P.grounded, st=P.standingOn, x0=P.pos.x, z0=P.pos.z, y0=P.pos.y, gy=P.groundY; window.RR_LEDGE=.34;
  let res; try{ res=_ug.apply(this,arguments); } finally { window.RR_LEDGE=0; }
  if(!LV.edgeGuard||!g0||!st||P.grounded||P.dead||LV.dying||P.vel.y>.01||(st.data&&st.data.conv)||st.slick===2||!World.solids.includes(st)) return res;
  const top=st.c.y+st.h.y; if(Math.abs(top-(gy!=null?gy:y0))>.3) return res;            /* the tile dropped/sank: let him fall */
  if(LV.supportBelow(P.pos.x+P.vel.x*.12,P.pos.z+P.vel.z*.12,top,7.6,st)) return res;                                 /* a platform below catches him: allowed */
  const on=(x,z,g)=>Math.abs(x-st.c.x)<=st.h.x+(g||.33)&&Math.abs(z-st.c.z)<=st.h.z+(g||.33);
  if(!on(x0,z0,.5)) return res;                                                               /* the tile moved away (retract): fall */
  const ax=on(P.pos.x,z0), az=on(x0,P.pos.z); let nx=x0, nz=z0;
  if(ax&&az){ if(Math.abs(P.pos.x-x0)>Math.abs(P.pos.z-z0)) nx=P.pos.x; else nz=P.pos.z; } else if(ax) nx=P.pos.x; else if(az) nz=P.pos.z;
  if(nx===x0) P.vel.x=0; if(nz===z0) P.vel.z=0;
  P.pos.set(nx,top,nz); P.vel.y=0; P.grounded=true; P.standingOn=st; P.groundY=top; P.coyoteTimer=0; P.group.position.copy(P.pos);
  return res; }; }
/* lane lock (owner: "sideways runs: only straight and back, I can't see where I'm stepping"): on east/west paths (side camera)
   depth input is ignored and Rumble is held on the path's centre line; mid-jump he is steered onto the line of the platform ahead/below.
   Free: north paths (camera behind), pads (turn and checkpoint pads), optional branch ledges. */
LV.laneLock=true;
{ const locked=z=>z&&(z.dir==="E"||z.dir==="W")&&!z.free;
  const standZone=p=>{ let b=null; for(const z of LV.zones){ if(p.x<z.x0-.35||p.x>z.x1+.35||p.z<z.z0-.6||p.z>z.z1+.6||Math.abs(z.y-p.y)>.7) continue; if(!b||Math.abs(z.y-p.y)<Math.abs(b.y-p.y)) b=z; } return b; };
  const aheadZone=(x,p)=>{ let b=null; for(const z of LV.zones){ if(!locked(z)||x<z.x0-.3||x>z.x1+.3||p.z<z.z0-1.6||p.z>z.z1+1.6||z.y>p.y+1.2||z.y<p.y-8) continue; if(!b||z.y>b.y) b=z; } return b; };
  let tz=null;
  /* a new level or a respawn starts unlocked (a line kept from the last level pulled Rumble off the next start) */
  { const _bl=Game.beginLevel; Game.beginLevel=function(){ tz=null; return _bl.apply(this,arguments); }; const _rs=Game.respawn; Game.respawn=function(){ tz=null; return _rs.apply(this,arguments); }; }
  const _ul=updatePlayer; updatePlayer=function(dt){ if(!LV.on||!LV.laneLock) return _ul.apply(this,arguments);
    const P=Player, p=P.pos;
    if(P.grounded){ const z=standZone(p); if(locked(z)){ const s=P.standingOn; tz=s&&s.c&&s.c.z>=z.z0-3&&s.c.z<=z.z1+3?s.c.z:(z.z0+z.z1)/2; } else tz=null; }
    else if(tz!=null){ /* airborne: only a jump that started on a side lane stays locked */ const z=aheadZone(p.x+P.vel.x*.3,p)||aheadZone(p.x,p); if(z) tz=(z.z0+z.z1)/2; }
    if(tz==null) return _ul.apply(this,arguments);
    const v=Input.vector; Input.vector=function(){ const r=v.apply(Input,arguments); const m=Math.hypot(r.x,r.z); r.x=Math.abs(r.x)>.3*m?Math.sign(r.x)*Math.min(1,m):0; r.z=0; return r; };
    let res; try{ res=_ul.apply(this,arguments); } finally { Input.vector=v; }
    if(!P.dead&&tz!=null){ const k=Math.min(1,dt*(P.grounded?14:10)); p.z+=(tz-p.z)*k; P.vel.z=0; P.group.position.z=p.z; }
    return res; };
  const _rl=Game.respawn.bind(Game); Game.respawn=function(){ tz=null; return _rl.apply(this,arguments); }; }
/* enemy tally for the results card: an enemy counts once it has been defeated (they come back when you respawn) */
{ const foes=()=>{ const H=LV.HZ||{}; return [].concat(H.walkers||[],H.guards||[],H.shooters||[],H.bats||[],H.divers||[]); };
  const _tk=LV.hzTick; LV.hzTick=function(dt){ _tk(dt); for(const h of foes()) if(h.dead) h._k=1; };
  window.RR_enemyTally=()=>{ if(!LV.on) return null; const L=foes(); return {t:L.length, d:L.filter(h=>h._k).length}; }; }
const _rs=Game.respawn.bind(Game); Game.respawn=function(){ const r=_rs.apply(this,arguments); if(!LV.on) return r;
  const c=LV.cpCur, st=LV.route[0]; const x=c?c.x:st?st.x:0, z=c?c.z:st?st.z:-2, y=c?c.top:(st?(typeof st.y==='function'?st.y():st.y):0);
  Player.pos.set(x,y+.05,z); Player.vel.set(0,0,0); LV.lastY=y; LV.dying=false; LV.hzReset(); cam.init=false; LV.zone=null;
  return r; };
{ const f=Game.beginLevel; Game.beginLevel=function(){ const r=f.apply(this,arguments); if(LV.on){ const s=LV.route[0]; if(s){ Player.pos.set(s.x,(typeof s.y==='function'?s.y():s.y)+.05,s.z); } LV.lastY=Player.pos.y; cam.init=false; if(LV.defs[LV.key].hint) try{ Game.hint(LV.defs[LV.key].hint); }catch(_){} } return r; }; }

// ---------------- art loading + export ----------------
LV.artLoadFn=(key,cb)=>LV.artLoad(key,cb);   /* the loader lives in lvx_core.js (Glow drawn unlit, metalness clamp) */
/* LV.artApply lives in lvx_core.js (detail shader, living floor, foam, section split). An older copy here overrode it until 2026-12-06. */
LV.manifest=()=>{ const r=v=>typeof v==='number'?Math.round(v*100)/100:v; const cl=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,r(v)]));
  return {key:LV.key,theme:LV.L.theme,pieces:LV.pieces.map(cl),walk:LV.walk.map(w=>[w.x0,w.x1,w.z0,w.z1,w.top,w.yTop].map(r)),zones:LV.zones.map(z=>({x0:r(z.x0),x1:r(z.x1),z0:r(z.z0),z1:r(z.z1),y:r(z.y),dir:z.dir})),bounds:cl(LV.bounds),dress:LV.L.dressSpec||null}; };
LV.saveManifest=async()=>{ const m=LV.manifest(); const res=await fetch('/__save?path='+location.pathname.replace(/[^/]*$/,'').slice(1)+'tools/blender/data/lv_'+m.key+'.json',{method:'POST',body:JSON.stringify(m)}); return res.status; };

// ---------------- the bot (dev): drives real key events along LV.route ----------------
LV.bot=(function(){ const held=new Set(); const kd=c=>{ if(held.has(c)) return; held.add(c); window.dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c,bubbles:true})); };
  const ku=c=>{ if(!held.has(c)) return; held.delete(c); window.dispatchEvent(new KeyboardEvent('keyup',{code:c,key:c,bubbles:true})); }; const rel=()=>[...held].forEach(ku);
  const S={on:false}; const val=v=>typeof v==='function'?v():v;
  function step(){ if(!S.on) return; requestAnimationFrame(step); const T=((performance.now()-S.t0)/1000);
    if(T>S.max){ S.on=false; rel(); S.log.push('TIMEOUT@wp'+S.i); return; }
    if(Game.state!=='play'){ rel(); if(Game.state==='complete'){ S.on=false; S.done=true; S.time=T; S.log.push('COMPLETE t='+T.toFixed(1)); } if(Game.state==='over'){ S.on=false; S.log.push('GAMEOVER'); } return; }
    if(Game.lives<S.lives){ S.lives=Game.lives; S.deaths++; S.log.push('DEATH@wp'+S.i+' p='+Player.pos.toArray().map(v=>v.toFixed(1))); S.dead=true; }
    if(Player.dead){ rel(); return; }
    if(S.dead){ S.dead=false; let k=0; for(let i=0;i<LV.route.length;i++){ if(LV.route[i].cp&&LV.route[i].cp<=S.cp) k=i+1; } S.i=k; }
    if(Game.hp<S.hp){ S.hits++; S.log.push('HIT@wp'+S.i); } S.hp=Game.hp;
    const P=Player.pos, w=LV.route[S.i]; if(!w){ rel(); return; }
    if(w.hunt){ const f=w.hunt(); if(f&&f.g){ const fx=f.g.position.x, fz=f.g.position.z, hx=fx-P.x, hz=fz-P.z, hd=Math.hypot(hx,hz); const wk=new Set(); if(hd>.8){ const ux=hx/hd, uz=hz/hd; if(ux>.38) wk.add('KeyD'); if(ux<-.38) wk.add('KeyA'); if(uz<-.38) wk.add('KeyW'); if(uz>.38) wk.add('KeyS'); }
      ['KeyA','KeyD','KeyW','KeyS'].forEach(c=>{ if(wk.has(c)) kd(c); else ku(c); }); if(hd<1.9&&!S.sp){ kd('KeyX'); S.sp=.2; } if(S.sp>0){ S.sp-=1/60; if(S.sp<=0){ ku('KeyX'); S.sp=0; } } if(S.jt>0){ S.jt-=1/60; if(S.jt<=0) ku('Space'); } S.lp={x:P.x,z:P.z}; return; } }
    const wx=val(w.x), wz=val(w.z), top=val(w.y), ex=wx-P.x, ez=wz-P.z, d=Math.hypot(ex,ez);
    if((!w.launch&&Player.grounded&&Math.abs(P.y-top)<.6&&d<(w.r||(w.j?1.1:1.5))&&!(w.stay&&w.c&&!w.c()))||(w.spring&&d<1.2&&Player.vel.y>8)){ if(w.cp) S.cp=w.cp; if(w.hold){ S.hold=w.hold; S.holdT=T; } S.i++; S.stuck=0; return; }
    if(S.hold){ if(S.hold()||(Player.grounded&&T-S.holdT>.8)){ S.hold=null; } else { ['KeyA','KeyD','KeyW','KeyS'].forEach(ku); return; } }
    if(w.c&&Player.grounded&&!w.c()){ ['KeyA','KeyD','KeyW','KeyS'].forEach(ku);
      const near=[...LV.HZ.walkers,...LV.HZ.guards].some(g=>{ if(g.dead) return false; const gx=g.ax==='x'?g.pos:g.other, gz=g.ax==='z'?g.pos:g.other; return Math.hypot(gx-P.x,gz-P.z)<2.3&&Math.abs(g.top-P.y)<.6; });
      if(near&&S.jt<=0){ kd('Space'); S.jt=.3; } if(S.jt>0){ S.jt-=1/60; if(S.jt<=0) ku('Space'); } return; }
    const sup=(x,z,y)=>World.solids.some(o=>Math.abs(o.c.y+o.h.y-y)<.4&&Math.abs(x-o.c.x)<o.h.x&&Math.abs(z-o.c.z)<o.h.z);
    const edge=Player.grounded&&d>.8&&!sup(P.x+ex/d*.75,P.z+ez/d*.75,P.y);
    const foe=[...LV.HZ.walkers,...LV.HZ.guards].find(g=>{ if(g.dead) return false; const gx=g.ax==='x'?g.pos:g.other, gz=g.ax==='z'?g.pos:g.other; const dd=Math.hypot(gx-P.x,gz-P.z); return dd<2.8&&Math.abs(g.top-P.y)<.6&&(ex*(gx-P.x)+ez*(gz-P.z))>0; })||(LV.threats?LV.threats():[]).find(g=>{ const dd=Math.hypot(g.x-P.x,g.z-P.z); return dd<4.6&&dd>.3&&Math.abs(g.top-P.y)<.6&&((g.x-P.x)*(ex)+(g.z-P.z)*(ez))>=0; });
    if((foe||(w.j&&(P.y<top-.3||edge)&&(d<3.6||edge)))&&Player.grounded&&S.jt<=0){ kd('Space'); S.jt=.3; S.dj=w.dj?1:0; }
    if(w.jat&&Player.grounded&&Math.hypot(P.x-w.jat.x,P.z-w.jat.z)<w.jat.d){ if(S.jt>0){ ku('Space'); S.jt=0; } else { kd('Space'); S.jt=.3; } }
    { const cr=Player.grounded&&d>.8&&World.crates.find(c=>!c.broken&&c.mesh&&Math.abs(c.mesh.position.y-.8-P.y)<.7&&Math.hypot(c.mesh.position.x-P.x,c.mesh.position.z-P.z)<2.1&&((c.mesh.position.x-P.x)*ex+(c.mesh.position.z-P.z)*ez)>0); const sh=(LV.HZ.shooters||[]).find(h=>!h.dead&&Math.abs(h.top-P.y)<.6&&Math.hypot(h.x-P.x,h.z-P.z)<2.2&&((h.x-P.x)*ex+(h.z-P.z)*ez)>0); if((cr||sh)&&!S.sp){ kd('KeyX'); S.sp=.2; } if(S.sp>0){ S.sp-=1/60; if(S.sp<=0){ ku('KeyX'); S.sp=0; } } }
    if(S.jt>0){ S.jt-=1/60; if(S.jt<=0) ku('Space'); }
    if(S.dj===1&&!Player.grounded&&S.jt<=0&&Player.vel.y<3){ kd('Space'); S.jt=.25; S.dj=2; }
    let dx=ex/(d||1), dz=ez/(d||1); if(d<.3){ dx=0; dz=0; }
    const want=new Set(); if(dx>.38) want.add('KeyD'); if(dx<-.38) want.add('KeyA'); if(dz<-.38) want.add('KeyW'); if(dz>.38) want.add('KeyS');
    if(!Player.grounded&&d<.7) want.clear(); if(w.spring&&Player.grounded&&d<.6) want.clear();
    ['KeyA','KeyD','KeyW','KeyS'].forEach(c=>{ if(want.has(c)) kd(c); else ku(c); });
    if(S.lp&&Math.hypot(P.x-S.lp.x,P.z-S.lp.z)<.002&&Player.grounded&&d>1.2&&!w.c&&!w.spring){ if(++S.stuck>90&&S.jt<=0){ kd('Space'); S.jt=.3; S.stuck=0; S.log.push('unstick@'+S.i); } } else S.stuck=0;
    S.lp={x:P.x,z:P.z}; }
  return { S, run(max){ rel(); Object.assign(S,{hold:null,on:true,i:0,log:[],deaths:0,hits:0,cp:0,dead:false,done:false,hp:Game.hp,lives:Game.lives,t0:performance.now(),jt:0,dj:0,stuck:0,max:max||300}); requestAnimationFrame(step); }, stop(){ S.on=false; rel(); } }; })();
})();
// dev helpers: LVX.test(levelIdxOrKey) starts the level and runs the bot; LVX.stat() reports
(function(){ const LV=window.LVX;
  LV.idx=k=>typeof k==='number'?k:LEVELS.findIndex(l=>l.name.startsWith(k));
  LV.test=async(k,max)=>{ Game.start(LV.idx(k)); await new Promise(r=>setTimeout(r,3500)); LV.bot.run(max||300); return {route:LV.route.length,cps:LV.cps.length,ov:LV.overlaps}; };
  LV.stat=()=>{ const S=LV.bot.S; return JSON.stringify({i:S.i,n:LV.route.length,on:S.on,done:S.done,t:S.time&&+S.time.toFixed(1),d:S.deaths,h:S.hits,log:S.log.slice(-10),pos:Player.pos.toArray().map(v=>+v.toFixed(1)),st:Game.state}); };
  LV.wait=s=>new Promise(r=>setTimeout(r,s*1000));
})();
(function(){ const LV=window.LVX;
  LV.suite=async(keys,max)=>{ LV.results=LV.results||{}; for(const k of keys){ LV.results[k]='running'; const info=await LV.test(k,max||240); const t0=performance.now();
      while(LV.bot.S.on&&performance.now()-t0<(max||240)*1000+5000) await LV.wait(1);
      const S=LV.bot.S; LV.results[k]={done:S.done,t:S.time&&+S.time.toFixed(1),d:S.deaths,h:S.hits,stuckAt:S.done?null:S.i,n:LV.route.length,ov:info.ov.length,log:S.log.slice(-6),pos:Player.pos.toArray().map(v=>+v.toFixed(1))}; }
    return 'suite done'; };
  LV.res=()=>JSON.stringify(LV.results);
})();
(function(){ const LV=window.LVX;
  // start the bot from checkpoint k (1-based) of the current level
  LV.from=(k,max)=>{ const c=LV.cps[k-1]; if(!c) return 'no cp'; LV.cps.forEach((q,i)=>{ if(i<k){ q.hit=true; } }); LV.cpCur=c; Game.respawn();
    LV.bot.run(max||200); const S=LV.bot.S; let idx=0; LV.route.forEach((w,i)=>{ if(w.cp&&w.cp<=k) idx=i+1; }); S.i=idx; S.cp=k; return 'from cp'+k+' wp'+idx; };
  // watch: sample the bot state every .25 s for s seconds (returns the last n samples)
  LV.watch=async(s,n)=>{ const out=[]; const t0=performance.now(); while(performance.now()-t0<s*1000&&LV.bot.S.on){ await LV.wait(.25); const P=Player; out.push(LV.bot.S.i+':'+P.pos.toArray().map(v=>v.toFixed(1)).join(',')+(P.grounded?' g':' a')+' hp'+Game.hp); } return out.slice(-(n||20)).join('\n'); };
})();
