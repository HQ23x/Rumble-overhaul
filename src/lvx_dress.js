// ---------------- LVX dressing: kit props per world, placed off the play lanes and out of the camera strip ----------------
(function(){
const LV=window.LVX;
// top = small props on wide platforms (back edges), floor = big props on the valley floor / around the level, sky = floating extras
const DRESS={
  jungle:{drop:12, top:[['Bush_Common',1.1],['Bush_Common_Flowers',1],['Fern_1',1.3],['Flower_3_Group',1.2],['Grass_Common_Tall',1.2],['Rock_Moss_1',.7],['Plant_1_Big',.9],['Mushroom_Common',1.2]],
          floor:[['CartoonTree_Round',2.4],['CartoonTree_Layered',2.6],['Pine_1',2.4],['Rock_Moss_2',2.4],['CartoonTree_Umbrella',2.4],['Pine_3',2.6]]},
  temple:{drop:10, top:[['D_Urns',1],['D_Tuft',1.2],['Ruin_Broken',.8],['Rock_Sand_1',.7],['D_Brazier',1],['Ruin_Column',.8]],
          floor:[['D_Obelisk',2.6],['D_Colonnade',2.2],['D_RuinWall',2.4],['CartoonTree_Palm',3.4],['Rock_Sand_2',3.2],['D_Guardian',2.6],['Ruin_Arch',2.4],['D_Pyramid',5]]},
  factory:{drop:14, top:[['F_Barrels',1],['Crates',1],['F_Barrier',1],['Tank',.6]],
          floor:[['F_Stack',3],['F_Cooling',2.6],['F_Gantry',2.6],['F_Machine',2.6],['Chimney',3.2],['F_PipeRun',2.6],['F_Crane',2.4],['Tank',2.6]]},
  sky:{drop:0, float:true, top:[['SK_Column',.8],['SK_Brazier',1],['Bush_Common',1],['Flower_4_Group',1.2],['SK_Rail',1]],
          floor:[['SK_IslandA',3],['SK_IslandB',3.2],['SK_IslandC',3],['SK_IslandD',2.8],['SK_CloudA',4],['SK_CloudB',4.4],['SK_CloudC',4],['SK_Arch',2.6],['SK_Debris',2.6]]},
  core:{drop:12, top:[['V_Vent',1],['V_MagmaRock',.8],['Rock_Basalt_1',.8],['CT_Spikes',.8]],
          floor:[['V_Basalt',3],['V_Obsidian',3],['V_DeadTree',3],['Rock_Basalt_2',3],['Spire_1',3],['V_Volcano',4],['V_LavaPool',3]]},
  crystal:{drop:14, top:[['C_CrystalsA',1],['C_Glowcap',1.1],['C_Mushrooms',1],['Crystal_1',.8],['C_Lantern',1],['Mushroom_Glow_1',1]],
          floor:[['C_GiantSpire',3],['C_CrystalWall',3],['C_Stalagmites',3],['C_Geode',2.6],['Crystal_2',3.2],['Crystal_3',3],['C_CrystalsB',3],['Rock_Cave_2',3]]},
  frost:{drop:12, top:[['S_Drift',1],['S_Lantern',1],['Rock_Ice_1',.7],['S_Snowman',.9],['IceShards',.8],['S_Log',.9]],
          floor:[['CartoonTree_SnowPine',3.6],['Pine_2',3.8],['S_IceSpikes',3],['Rock_Ice_2',3],['S_Cabin',2.4],['Prop_Ice',3],['CartoonTree_SnowPine',4.2]]},
  marsh:{drop:8, top:[['M_Toadstools',1],['M_Cattails',1.1],['Reeds',1.1],['M_LanternPost',1],['Log_Mossy',.8]],
          floor:[['M_Mangrove',3.4],['CartoonTree_Swamp',3.6],['V_DeadTree',3.2],['M_Dock',2.4],['CartoonTree_Swamp',3.2],['M_Cattails',3],['Rock_Moss_3',3]]},
  clock:{drop:16, top:[['K_Lamp',1],['K_Chimneys',.8],['Crates',.9],['K_Neon',.9]],
          floor:[['K_ClockTower',3],['K_House',3],['K_RoofRow',3],['K_WaterTower',3],['K_PipeStack',3],['K_GearWall',3],['K_ClockFacade',3],['K_GearSpin',3]]},
  citadel:{drop:12, top:[['CT_Brazier',1],['CT_Banner',1],['CT_Spikes',.8],['V_MagmaRock',.8]],
          floor:[['CT_Tower',3],['Spire_2',3.2],['V_Obsidian',3],['Rock_Basalt_3',3],['CT_Banner',3],['V_Basalt',3]]},
};
LV.DRESS=DRESS;
// real size of a kit part (largest bbox side, metres) so a raw scale factor can be capped
const SZ={}; function partSize(n){ if(SZ[n]!=null) return SZ[n]; const p=RR_NKIT.parts[n]; const b=new THREE.Box3(); try{ (Array.isArray(p)?p:[p]).forEach(q=>{ const g=q.geo||q.geometry; if(g){ g.computeBoundingBox(); b.union(g.boundingBox); } }); }catch(_){} const v=b.isEmpty()?1:b.getSize(new THREE.Vector3()); return SZ[n]=b.isEmpty()?1:Math.max(v.x,v.y,v.z); }
function capScale(n,sc,cap){ return Math.min(sc,cap/partSize(n)); }
function rnd(seed){ let s=seed|0||1; return ()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
function inCamStrip(x,z){ // the space between the camera and the lanes: south of E/W zones, behind N zones
  for(const zn of LV.zones){ const ew=zn.dir!=='N';
    if(ew){ if(x>zn.x0-14&&x<zn.x1+14&&z>zn.z0-1&&z<zn.z1+26) return true; }
    else { if(x>zn.x0-9&&x<zn.x1+9&&z>zn.z0-2&&z<zn.z1+20) return true; } }
  return false; }
function distWalk(x,z){ let d=1e9; for(const w of LV.walk){ const dx=Math.max(w.x0-x,0,x-w.x1), dz=Math.max(w.z0-z,0,z-w.z1); d=Math.min(d,Math.hypot(dx,dz)); } return d; }
function nearRoute(x,z,y,r){ return LV.route.some(w=>{ const wx=typeof w.x==='function'?null:w.x, wz=typeof w.z==='function'?null:w.z; return wx!=null&&wz!=null&&Math.hypot(wx-x,wz-z)<r; }); }
/* ---- composed set dressing (replaces random scatter). Platform tops: designed corner groups, matched pairs framing checkpoints and
   wide pads, guard rails sitting exactly on the back edge and lined up with it. Valley floor: groves of one species, tight rock groups,
   man-made pieces in axis-aligned rows (streets / yards), a couple of far landmarks. Everything is seeded per level, so it never changes. */
const TOPS={
  jungle:{pair:['Plant_1_Big',.75], groups:[[['Bush_Common_Flowers',.72],['Fern_1',.5],['Flower_3_Group',.55]],[['Rock_Moss_1',.55],['Fern_1',.45],['Mushroom_Common',1.3]],[['Bush_Common',.78],['Grass_Common_Tall',.8],['Clover_1',.9]]]},
  temple:{pair:['D_Brazier',.75], groups:[[['Ruin_Column',.55],['Ruin_Broken',.5],['D_Tuft',1.2]],[['D_Urns',.5],['D_Tuft',1.2]],[['Rock_Sand_1',.55],['D_Tuft',1.1],['D_Tuft',.9]]]},
  factory:{edge:['F_Barrier',.95], groups:[[['Crates',.78],['F_Barrels',.85]],[['Tank',.62],['F_Barrels',.8]],[['F_Barrels',.9],['Crates',.7]]]},
  sky:{edge:['SK_Rail',.75], pair:['SK_Brazier',.75], groups:[[['Bush_Common',.7],['Flower_4_Group',.55]],[['SK_Column',.42],['Flower_4_Group',.5]]]},
  core:{groups:[[['V_MagmaRock',.42],['Rock_Basalt_1',.5]],[['Rock_Basalt_1',.6],['V_MagmaRock',.3]]]},
  crystal:{pair:['C_Lantern',.68], groups:[[['C_CrystalsA',.32],['Crystal_1',.42],['Mushroom_Glow_1',.8]],[['C_Mushrooms',.42],['Mushroom_Glow_1',.75]]]},
  frost:{pair:['S_Lantern',.68], groups:[[['Rock_Ice_1',.55],['S_Drift',.55],['IceShards',.38]],[['S_Log',.48],['S_Drift',.5]],[['S_Snowman',.5],['S_Drift',.45]]]},
  marsh:{pair:['M_LanternPost',.8], groups:[[['M_Cattails',.9],['Reeds',.9],['M_Toadstools',.55]],[['Log_Mossy',.65],['Reeds',.8]]]},
  clock:{pair:['K_Lamp',.62], groups:[[['Crates',.58],['K_Chimneys',.32]],[['Crates',.6]]]},
  citadel:{edge:['CT_Spikes',.45], pair:['CT_Brazier',.68], groups:[[['V_MagmaRock',.38],['Rock_Basalt_1',.45]]]},
};
const FLOOR={
  jungle:{grove:['CartoonTree_Round','CartoonTree_Layered','CartoonTree_Umbrella','Pine_1','Pine_3'], rock:['Rock_Moss_2'], gw:.8},
  temple:{grove:['CartoonTree_Palm'], rock:['Rock_Sand_2'], set:['D_Obelisk','D_Colonnade','D_RuinWall','D_Guardian','Ruin_Arch'], mark:['D_Pyramid'], gw:.35, sw:.4},
  factory:{set:['F_Stack','F_Gantry','F_Machine','Chimney','F_PipeRun','Tank'], mark:['F_Crane','F_Cooling'], gw:0, sw:1},
  sky:{float:['SK_IslandA','SK_IslandB','SK_IslandC','SK_IslandD','SK_CloudA','SK_CloudB','SK_CloudC','SK_Arch','SK_Debris']},
  core:{grove:['V_DeadTree'], rock:['V_Basalt','V_Obsidian','Rock_Basalt_2','Spire_1'], set:['V_LavaPool'], mark:['V_Volcano'], gw:.3, sw:.1},
  crystal:{grove:['Crystal_2','Crystal_3','C_CrystalsB'], rock:['C_Stalagmites','Rock_Cave_2'], mark:['C_GiantSpire','C_CrystalWall'], gw:.5},
  frost:{grove:['CartoonTree_SnowPine','Pine_2'], rock:['S_IceSpikes','Rock_Ice_2','Prop_Ice'], set:['S_Cabin'], gw:.65, sw:.1},
  marsh:{grove:['M_Mangrove','CartoonTree_Swamp','V_DeadTree'], rock:['M_Cattails','Rock_Moss_3'], set:['M_Dock'], gw:.7, sw:.1},
  clock:{set:['K_House','K_RoofRow','K_WaterTower','K_PipeStack','K_GearWall','K_ClockFacade','K_GearSpin'], mark:['K_ClockTower'], gw:0, sw:1},
  citadel:{set:['CT_Tower','CT_Banner'], rock:['Spire_2','V_Obsidian','Rock_Basalt_3','V_Basalt'], gw:0, sw:.35},
};
LV.TOPS=TOPS; LV.FLOOR=FLOOR; LV.lodBB=1e9;   /* floor trees: the lighter real _lo model (no fluffy leaf shell) only on phone tiers, far out; the _bb cut-outs read as dark discs, never used */
const MAN=/^(F_|K_|CT_|SK_Rail|SK_Column|SK_Brazier|SK_Arch|D_|C_Lantern|S_Lantern|S_Cabin|S_Log|M_LanternPost|M_Dock|Crates|Tank|Ruin_|Chimney|V_LavaPool|V_Vent)/;
const BX={}; function pbox(n){ if(BX[n]) return BX[n]; const p=RR_NKIT.parts[n]; const b=new THREE.Box3(); try{ (Array.isArray(p)?p:[p]).forEach(q=>{ const g=q.geo||q.geometry; if(g){ g.computeBoundingBox(); b.union(g.boundingBox); } }); }catch(_){}
  if(b.isEmpty()) return BX[n]={sx:1,sy:1,sz:1}; const s=b.getSize(new THREE.Vector3()); return BX[n]={sx:s.x,sy:s.y,sz:s.z}; }
LV.dressAuto=function(){ const th=LV.L.theme, D=DRESS[th]||DRESS.jungle; if(!window.RR_nkitBuild||!window.RR_NKIT||!RR_NKIT.parts) return; const R=rnd(LV.key.charCodeAt(0)*97+LV.key.charCodeAt(2)*13);
  const place=[]; const has=n=>!!RR_NKIT.parts[n]; const TAU=Math.PI*2;
  /* ---------- platform tops ---------- */
  const T=TOPS[th]||TOPS.jungle; const wps=LV.route.filter(w=>typeof w.x==='number'&&typeof w.z==='number');
  const block=[]; for(const q of LV.pieces){ if(q.t==='plat') continue; if(q.x0!=null) block.push({x0:q.x0-.8,x1:q.x1+.8,z0:q.z0-.8,z1:q.z1+.8,y:q.top}); else if(q.x!=null){ const r=q.t==='enemy'?2.2:1.6; block.push({x0:q.x-r,x1:q.x+r,z0:q.z-r,z1:q.z+r,y:q.top!=null?q.top:q.y}); } }
  const dots=[]; (World.crates||[]).forEach(c=>dots.push(c.mesh.position)); (World.collectibles||[]).forEach(c=>c.mesh&&dots.push(c.mesh.position)); (LV.cps||[]).forEach(c=>{ const x=c.x!=null?c.x:(c.pos&&c.pos.x), z=c.z!=null?c.z:(c.pos&&c.pos.z); if(x!=null) dots.push({x,y:c.y!=null?c.y:(c.top||0),z,r:1.6}); });
  if(LV.goal) dots.push({x:LV.goal.x,y:LV.goal.top,z:LV.goal.z,r:3});
  const occ=[];
  const rectD=(x,z,o)=>Math.hypot(Math.max(o.x0-x,0,x-o.x1),Math.max(o.z0-z,0,z-o.z1));
  function free(p,o){ if(o.x0<p.x0+.1||o.x1>p.x1-.1||o.z0<p.z0+.1||o.z1>p.z1-.1) return false;
    for(const b of block) if(Math.abs((b.y||0)-p.top)<3&&o.x0<b.x1&&b.x0<o.x1&&o.z0<b.z1&&b.z0<o.z1) return false;
    for(const b of occ) if(o.x0<b.x1+.05&&b.x0<o.x1+.05&&o.z0<b.z1+.05&&b.z0<o.z1+.05) return false;
    for(const d of dots) if(Math.abs((d.y||0)-p.top)<3.5&&rectD(d.x,d.z,o)<(d.r||.75)) return false;
    for(let i=0;i<wps.length;i++){ const a=wps[i], b=wps[i+1]||a; if(Math.abs(a.y-p.top)>2.6&&Math.abs(b.y-p.top)>2.6) continue; const L=Math.hypot(b.x-a.x,b.z-a.z), n=Math.max(1,Math.ceil(L/.5));
      for(let k=0;k<=n;k++){ const t=k/n; if(rectD(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,o)<1.15) return false; } }
    return true; }
  /* footprint of a part at scale sc, turned by rot (only quarter turns for man-made pieces; organic ones are treated as round) */
  function foot(n,sc,rot){ const b=pbox(n); if(!MAN.test(n)){ const r=Math.max(b.sx,b.sz)*sc*.42; return {hx:r,hz:r}; } const q=Math.abs(Math.sin(rot))>.7; return {hx:(q?b.sz:b.sx)*sc/2,hz:(q?b.sx:b.sz)*sc/2}; }
  function put(p,n,sc,x,z,rot){ const f=foot(n,sc,rot), o={x0:x-f.hx,x1:x+f.hx,z0:z-f.hz,z1:z+f.hz}; if(!free(p,o)) return false; occ.push(o); place.push([n,x,p.top,z,sc,rot]); return true; }
  /* edges a platform can be dressed along: the back (north) edge for side-view lanes and pads, the two long sides for north lanes */
  function edges(p){ const ew=p.dir==='E'||p.dir==='W'||p.kind==='pad'||!p.dir; if(ew) return [{ax:'x',c:p.z0,n:1,a0:p.x0,a1:p.x1}]; return [{ax:'z',c:p.x0,n:1,a0:p.z0,a1:p.z1},{ax:'z',c:p.x1,n:-1,a0:p.z0,a1:p.z1}]; }
  // along-edge / across-edge -> x,z ; manmade long axis goes along the edge
  const XZ=(e,a,off)=>e.ax==='x'?{x:a,z:e.c+e.n*off}:{x:e.c+e.n*off,z:a};
  function alongRot(n,e){ const b=pbox(n); const longX=b.sx>=b.sz; return (e.ax==='x')===longX?0:Math.PI/2; }
  function halves(n,sc,rot,e){ const f=foot(n,sc,rot); return e.ax==='x'?{al:f.hx,ac:f.hz}:{al:f.hz,ac:f.hx}; }
  function group(p,e,end,items){ const s=end?-1:1, a0=end?e.a1:e.a0; let ok=0, heroA=0, heroH=null;
    items.forEach((it,i)=>{ const [n,base]=it; if(!has(n)||(i>0&&!heroH)) return; const sc=base*(.92+R()*.16); const rot=MAN.test(n)?alongRot(n,e)+(R()<.5?0:Math.PI):R()*TAU; const h=halves(n,sc,rot,e);
      let a,off; if(i===0){ a=a0+s*(h.al+.18); off=h.ac+.18; } else if(i===1){ a=heroA+s*(heroH.al+h.al+.08); off=h.ac+.18; } else { a=heroA+s*(heroH.al*.5); off=heroH.ac*2+h.ac+.24; }
      const P=XZ(e,a,off); if(put(p,n,sc,P.x,P.z,rot)){ ok++; if(i===0){ heroA=a; heroH=h; } } else if(i===0) return; });
    return ok>0; }
  function pair(p,e,it){ const [n,base]=it; if(!has(n)) return false; const b=pbox(n), sc=base; const asym=MAN.test(n); let ok=0;
    for(const end of [0,1]){ const rot=asym?alongRot(n,e)+(end?Math.PI:0):0; const h=halves(n,sc,rot,e); const a=end?e.a1-h.al-.2:e.a0+h.al+.2; const P=XZ(e,a,h.ac+.2); if(put(p,n,sc,P.x,P.z,rot)) ok++; } return ok===2; }
  function rail(p,e,it){ const [n,base]=it; if(!has(n)) return false; const rot=alongRot(n,e), h=halves(n,base,rot,e), step=h.al*2+.3; const L=e.a1-e.a0-.6, cnt=Math.floor((L+.3)/step); if(cnt<2) return false;
    const start=e.a0+.3+(L-(cnt*step-.3))/2+h.al; let run=[];
    const flush=()=>{ if(run.length>=2) run.forEach(q=>{ occ.push(q.o); place.push(q.v); }); run=[]; };
    for(let i=0;i<cnt;i++){ const a=start+i*step, P=XZ(e,a,h.ac+.06), f=foot(n,base,rot), o={x0:P.x-f.hx,x1:P.x+f.hx,z0:P.z-f.hz,z1:P.z+f.hz}; if(free(p,o)) run.push({o,v:[n,P.x,p.top,P.z,base,rot]}); else flush(); }
    flush(); return true; }
  const okKind={ground:1,pad:1,brick:1,metal:1,stone:1,deck:1,root:1,ledge:1,ice:1}; let idx=0;
  const cpOn=p=>(LV.cps||[]).some(c=>{ const x=c.x!=null?c.x:(c.pos&&c.pos.x), z=c.z!=null?c.z:(c.pos&&c.pos.z); return x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1; });
  for(const p of LV.pieces){ if(p.t!=='plat'||!okKind[p.kind]) continue; const W=p.x1-p.x0, Dp=p.z1-p.z0; if(Math.min(W,Dp)<3||W*Dp<12) continue; idx++;
    const es=edges(p), e=es[idx%es.length], L=e.a1-e.a0, groups=T.groups||[];
    if(T.pair&&(cpOn(p)||(p.kind==='pad'&&W>=6&&Dp>=6&&idx%2===0))){ if(pair(p,e,T.pair)) continue; }
    if(T.edge&&L>=8&&idx%3===1){ rail(p,e,T.edge); if(groups.length&&L>=12) group(p,e,1,groups[idx%groups.length]); continue; }
    if(idx%4===3||!groups.length) continue;   // every 4th platform stays bare: room to breathe
    const g=groups[(idx*7+3)%groups.length]; if(!group(p,e,idx%2,g)) group(p,e,1-idx%2,g);
    if(L>=13&&groups.length>1) group(p,e,1-idx%2,groups[(idx+1)%groups.length]); }
  /* ---------- valley floor ---------- */
  LV.lodLo=({low:24,med:40})[(typeof GFX!=='undefined'&&GFX.tier)||'high']||1e9; const F=FLOOR[th]||FLOOR.jungle, tier=(typeof GFX!=='undefined'&&GFX.tier)||'high', keepF={low:.45,med:.7}[tier]||1, farF={low:40,med:50,ultra:75}[tier]||62;
  const b=LV.bounds, fy=D.float?null:b.y0-D.drop-1, scaleOf=n=>{ const t=D.floor.find(q=>q[0]===n); return t?t[1]:3; };
  const minD=D.float?16:13; const ok=(x,z)=>{ const d=distWalk(x,z); return d>=minD&&d<=farF&&!inCamStrip(x,z); };
  const centers=[]; const step=D.float?14:11;
  for(let x=b.x0-62;x<=b.x1+62;x+=step) for(let z=b.z0-62;z<=b.z1+34;z+=step){ const px=x+(R()-.5)*step*.9, pz=z+(R()-.5)*step*.9; if(!ok(px,pz)) continue; centers.push([px,pz,R()]); }
  centers.sort((a,b)=>a[2]-b[2]); const used=[], marks=[];
  const lo=n=>n+'_lo', capFor=d=>d<30?14:26, lod=(n,d)=>{ if(d>LV.lodBB&&has(n+'_bb')) return n+'_bb_ns'; if(d>LV.lodLo&&has(n+'_lo')) return n+'_lo_ns'; return lo(n); }, push=(n,x,z,sc,rot,y)=>{ const d=distWalk(x,z); place.push([lod(n,d),x,y!=null?y:fy,z,capScale(n,sc,capFor(d)),rot]); };
  for(const [cx,cz] of centers){ const d=distWalk(cx,cz), grow=1+Math.min(1,d/40)*.8; if(R()>keepF) continue;
    if(D.float){ if(used.some(u=>Math.hypot(u[0]-cx,u[1]-cz)<15)) continue; used.push([cx,cz]); const L=(F.float||[]).filter(has); if(!L.length) continue; const n=L[Math.floor(R()*L.length)];
      push(n,cx,cz,scaleOf(n)*(.8+R()*.4)*grow,R()*TAU,b.y0-14+R()*(b.y1-b.y0+20)); continue; }
    // a landmark far out, at most two per level, well apart
    const M=(F.mark||[]).filter(has); if(M.length&&d>34&&marks.length<2&&marks.every(m=>Math.hypot(m[0]-cx,m[1]-cz)>70)&&!used.some(u=>Math.hypot(u[0]-cx,u[1]-cz)<16)){
      marks.push([cx,cz]); used.push([cx,cz,16]); const n=M[marks.length%M.length]; push(n,cx,cz,scaleOf(n)*1.15*grow,Math.round(R()*4)*Math.PI/2); continue; }
    if(used.some(u=>Math.hypot(u[0]-cx,u[1]-cz)<(u[2]||13))) continue;
    const roll=R(), G=(F.grove||[]).filter(has), K=(F.rock||[]).filter(has), S=(F.set||[]).filter(has);
    const gw=F.gw==null?.7:F.gw, sw=F.sw||0;
    if(S.length&&roll<sw){ // a row of man-made pieces, all square to the world (a street / yard), same facing
      const n=S[Math.floor(R()*S.length)], rot=R()<.5?0:Math.PI, sc=scaleOf(n)*(.9+R()*.2)*grow, bx=pbox(n), w=Math.min(bx.sx*sc,14)+1.2; const cnt=2+Math.floor(R()*3), alongX=R()<.7;
      let n2=S[(S.indexOf(n)+1)%S.length]; let k=0; for(let i=0;i<cnt;i++){ const o=(i-(cnt-1)/2)*w, x=cx+(alongX?o:0), z=cz+(alongX?0:o); if(!ok(x,z)) continue; push(i%2&&S.length>1&&R()<.4?n2:n,x,z,sc,rot+(alongX?0:Math.PI/2)); k++; }
      used.push([cx,cz,w*cnt*.5+6]); continue; }
    if(G.length&&roll<sw+gw){ // a grove of one species: big tree in the middle, smaller ones round it on a sunflower spiral
      const n=G[Math.floor(R()*G.length)], base=scaleOf(n)*grow, cnt=3+Math.floor(R()*4), sp=2.6*base/2.4; let k=0;
      for(let i=0;i<cnt;i++){ const r=i?sp*Math.sqrt(i+.6):0, a=i*2.39996+R()*.4, x=cx+Math.cos(a)*r, z=cz+Math.sin(a)*r; if(!ok(x,z)) continue; push(n,x,z,base*(i?(.68+R()*.22):1.05),R()*TAU); k++; }
      used.push([cx,cz,sp*3+5]); continue; }
    if(K.length){ const n=K[Math.floor(R()*K.length)], base=scaleOf(n)*grow, cnt=1+Math.floor(R()*3);
      for(let i=0;i<cnt;i++){ const a=R()*TAU, r=i?1.6*base:0, x=cx+Math.cos(a)*r, z=cz+Math.sin(a)*r; if(ok(x,z)) push(n,x,z,base*(i?.6+R()*.25:1),R()*TAU); }
      used.push([cx,cz,9]); } }
  /* build in 80 m cells: every cell's instanced meshes get one bounding sphere and are hidden when it is off screen or beyond the fog
     (three can't cull an InstancedMesh by its instances, so before this every prop was drawn every frame, mostly twice with the shadow pass) */
  LV.cull=[]; const cells={}; place.forEach(p=>{ const k=Math.floor(p[1]/80)+','+Math.floor(p[3]/80); (cells[k]=cells[k]||[]).push(p); });
  for(const k in cells){ const before=new Set(World.root.children); try{ RR_nkitBuild(cells[k]); }catch(e){ console.warn('[LVX] dress',e); continue; }
    const box=new THREE.Box3(), tb=new THREE.Box3(), m4=new THREE.Matrix4(); const ims=[];
    World.root.children.forEach(c=>{ if(before.has(c)||!c.isInstancedMesh) return; ims.push(c); const g=c.geometry; if(!g.boundingBox) g.computeBoundingBox();
      for(let i=0;i<c.count;i++){ c.getMatrixAt(i,m4); tb.copy(g.boundingBox).applyMatrix4(m4); box.union(tb); } });
    if(ims.length&&!box.isEmpty()){ const sp=box.getBoundingSphere(new THREE.Sphere()); ims.forEach(im=>im.frustumCulled=false); LV.cull.push({ims,sp}); } }
  LV.dressCount=place.length; LV.dressPlaced=place; };
})();
// ---------------- bonus placement: pickup lines on bare walkways + crate stashes on wide pads (off the running lane) ----------------
(function(){ const LV=window.LVX;
  function rnd(seed){ let s=seed|0||1; return ()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
  LV.placeBonus=function(){ const R=rnd(LV.key.charCodeAt(0)*131+LV.key.charCodeAt(2)*7+3); const C=World.collectibles||[], K=World.crates||[];
    const wps=LV.route.filter(w=>typeof w.x==='number'&&typeof w.z==='number');
    const segD=(x,z,a,b)=>{ const dx=b.x-a.x, dz=b.z-a.z, L2=dx*dx+dz*dz||1; let t=((x-a.x)*dx+(z-a.z)*dz)/L2; t=Math.max(0,Math.min(1,t)); return Math.hypot(a.x+dx*t-x,a.z+dz*t-z); };
    // clear of the path the player actually runs (route segments, not just waypoints) and of checkpoint respawn spots
    const near=(x,z,r)=>{ for(let i=0;i<wps.length;i++){ if(Math.hypot(wps[i].x-x,wps[i].z-z)<r) return true; if(i>0&&segD(x,z,wps[i-1],wps[i])<r+.5) return true; } return (LV.cps||[]).some(c=>{ const cx=c.x!=null?c.x:(c.pos&&c.pos.x), cz=c.z!=null?c.z:(c.pos&&c.pos.z); return cx!=null&&Math.hypot(cx-x,cz-z)<2.6; }); };
    const used=(x,z,r)=>K.some(c=>Math.hypot(c.mesh.position.x-x,c.mesh.position.z-z)<r)||C.some(c=>c.mesh&&Math.hypot(c.mesh.position.x-x,c.mesh.position.z-z)<r*.7);
    const inRect=(p,x,z)=>x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1;
    const goal=LV.goal; let lines=0, crates=0, pads=0;
    for(const p of LV.pieces){ if(p.t!=='plat') continue; const ew=p.dir==='E'||p.dir==='W'; const L=ew?p.x1-p.x0:p.z1-p.z0, W=ew?p.z1-p.z0:p.x1-p.x0;
      if(goal&&Math.hypot((p.x0+p.x1)/2-goal.x,(p.z0+p.z1)/2-goal.z)<9) continue;
      // 1) a line of pickups along a long bare walkway (the lane centre, where the player runs anyway)
      const have=C.filter(c=>c.mesh&&inRect(p,c.mesh.position.x,c.mesh.position.z)).length;
      if(L>=7&&have<2&&p.kind!=='pad'){ const n=Math.min(5,Math.floor(L/2.4)), cx=(p.x0+p.x1)/2, cz=(p.z0+p.z1)/2;
        for(let i=0;i<n;i++){ const t=(i+.5)/n; const x=ew?p.x0+1+(L-2)*t:cx, z=ew?cz:p.z0+1+(L-2)*t; placeLumen({x,d:-z,y:p.top+1.1}); } lines++; }
      // 2) crate stash on a wide pad: two or three crates on the far edge, away from the waypoints
      if(W>=6.5&&L>=6&&!(ew&&p.kind!=='pad'&&!p.branch)&&R()<.8){ pads++; const n=2+(R()<.45?1:0); const roll=R(); const ax=ew?'x':'z';
        // far edge: north for E/W lanes (seen from the side camera), west or east side for N lanes
        const side=R()<.5?-1:1; const ex=ew?null:(side<0?p.x0+1:p.x1-1), ez=ew?p.z0+1:null; const a0=(ew?p.x0:p.z0)+1.6, a1=(ew?p.x1:p.z1)-1.6;
        const start=a0+R()*Math.max(0,(a1-a0)-n*1.3);
        for(let i=0;i<n;i++){ const a=start+i*1.3; const x=ew?a:ex, z=ew?ez:a; if(near(x,z,1.9)||used(x,z,1.4)) continue;
          let type='basic'; if(i===n-1&&roll<.22) type='bounce'; else if(roll>.8&&i===0) type='metal'; else if(roll>.55&&i===n-1) type='mystery';
          elevCrate(type,x,-z,p.top); crates++;
          if(type==='bounce') for(let k=0;k<4;k++) placeLumen({x,d:-z,y:p.top+3.2+k*1.1}); } }
    }
    LV.bonusInfo={lines,crates,pads}; };
  const FR=new THREE.Frustum(), PM=new THREE.Matrix4();
  const _t=LV.hzTick, SP=new THREE.Sphere(); LV.hzTick=function(dt){ _t(dt); if(LV.artCells&&LV.artCells.length){ const far=((scene.fog&&scene.fog.far)||220)+30, cp=camera.position; for(const m of LV.artCells){ if(!m.parent) continue; SP.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld); m.visible=SP.center.distanceTo(cp)-SP.radius<far; } } if(!LV.cull||!LV.cull.length) return; camera.updateMatrixWorld(); PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); FR.setFromProjectionMatrix(PM);
    const far=((scene.fog&&scene.fog.far)||220)+30, cp=camera.position; for(const c of LV.cull){ const v=FR.intersectsSphere(c.sp)&&c.sp.center.distanceTo(cp)-c.sp.radius<far; if(c.v!==v){ c.v=v; c.ims.forEach(im=>im.visible=v); } } };
})();
