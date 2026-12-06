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
    if(ew){ if(x>zn.x0-6&&x<zn.x1+6&&z>zn.z0-1&&z<zn.z1+17) return true; }
    else { if(x>zn.x0-4&&x<zn.x1+4&&z>zn.z0-2&&z<zn.z1+14) return true; } }
  return false; }
function distWalk(x,z){ let d=1e9; for(const w of LV.walk){ const dx=Math.max(w.x0-x,0,x-w.x1), dz=Math.max(w.z0-z,0,z-w.z1); d=Math.min(d,Math.hypot(dx,dz)); } return d; }
function nearRoute(x,z,y,r){ return LV.route.some(w=>{ const wx=typeof w.x==='function'?null:w.x, wz=typeof w.z==='function'?null:w.z; return wx!=null&&wz!=null&&Math.hypot(wx-x,wz-z)<r; }); }
LV.dressAuto=function(){ const th=LV.L.theme, D=DRESS[th]||DRESS.jungle; if(!window.RR_nkitBuild||!window.RR_NKIT||!RR_NKIT.parts) return; const R=rnd(LV.key.charCodeAt(0)*97+LV.key.charCodeAt(2)*13);
  const place=[]; const has=n=>!!RR_NKIT.parts[n];
  const tops=D.top.filter(t=>has(t[0])), floors=D.floor.filter(t=>has(t[0]));
  // small props on the wide platforms: the back edge, away from the route and pickups
  for(const p of LV.pieces){ if(p.t!=='plat'||!(p.kind==='ground'||p.kind==='pad'||p.kind==='brick'||p.kind==='metal')) continue; const W=p.x1-p.x0, Dp=p.z1-p.z0; if(W*Dp<18) continue;
    const n=Math.min(4,Math.floor(W*Dp/14)); for(let i=0;i<n;i++){ let x,z; if(p.dir==='N'){ x=R()<.5?p.x0+.55:p.x1-.55; z=p.z0+.8+R()*(Dp-1.6); } else { z=p.z0+.5+R()*.4; x=p.x0+.8+R()*(W-1.6); }
      if(nearRoute(x,z,p.top,1.6)||!tops.length) continue; const t=tops[Math.floor(R()*tops.length)]; place.push([t[0],x,p.top,z,capScale(t[0],t[1]*(.8+R()*.4),2.4),R()*6.28]); } }
  // big props on the floor around the level (never in the camera strip, never on the lanes)
  if(floors.length){ const b=LV.bounds, fy=D.float?null:b.y0-D.drop-1; const step=D.float?14:8;
    for(let x=b.x0-60;x<=b.x1+60;x+=step) for(let z=b.z0-60;z<=b.z1+30;z+=step){ const px=x+(R()-.5)*step*.8, pz=z+(R()-.5)*step*.8; const d=distWalk(px,pz);
      if(d<(D.float?16:13)||d>60||inCamStrip(px,pz)) continue; if(R()<.55) continue; const t=floors[Math.floor(R()*floors.length)];
      const y=D.float?b.y0-14+R()*(b.y1-b.y0+20):fy; const cap=d<30?14:26; // big set pieces only far from the lanes
      place.push([t[0],px,y,pz,capScale(t[0],t[1]*(.75+R()*.5)*(1+Math.min(1,d/40)*.8),cap),R()*6.28]); } }
  if(place.length) try{ RR_nkitBuild(place); }catch(e){ console.warn('[LVX] dress',e); }
  LV.dressCount=place.length; };
})();
