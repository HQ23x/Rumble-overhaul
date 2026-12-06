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
LV.dressAuto=function(){ const th=LV.L.theme, D=DRESS[th]||DRESS.jungle; if(!window.RR_nkitBuild||!window.RR_NKIT||!RR_NKIT.parts) return; const R=rnd(LV.key.charCodeAt(0)*97+LV.key.charCodeAt(2)*13);
  const place=[]; const has=n=>!!RR_NKIT.parts[n];
  const tops=D.top.filter(t=>has(t[0])), floors=D.floor.filter(t=>has(t[0]));
  // small props on the wide platforms: the back edge, away from the route and pickups
  for(const p of LV.pieces){ if(p.t!=='plat'||!(p.kind==='ground'||p.kind==='pad'||p.kind==='brick'||p.kind==='metal')) continue; const W=p.x1-p.x0, Dp=p.z1-p.z0; if(W*Dp<18) continue;
    const n=Math.min(4,Math.floor(W*Dp/14)); for(let i=0;i<n;i++){ let x,z; if(p.dir==='N'){ x=R()<.5?p.x0+.55:p.x1-.55; z=p.z0+.8+R()*(Dp-1.6); } else { z=p.z0+.5+R()*.4; x=p.x0+.8+R()*(W-1.6); }
      if(nearRoute(x,z,p.top,1.6)||!tops.length) continue; const t=tops[Math.floor(R()*tops.length)]; place.push([t[0],x,p.top,z,capScale(t[0],t[1]*(.8+R()*.4),2.4),R()*6.28]); } }
  // big props on the floor around the level (never in the camera strip, never on the lanes)
  const tier=(typeof GFX!=='undefined'&&GFX.tier)||'high', keepF={low:.4,med:.65}[tier]||1, farF={low:38,med:48}[tier]||60;   /* phones: fewer, nearer floor props */
  if(floors.length){ const b=LV.bounds, fy=D.float?null:b.y0-D.drop-1; const step=D.float?14:8;
    for(let x=b.x0-60;x<=b.x1+60;x+=step) for(let z=b.z0-60;z<=b.z1+30;z+=step){ const px=x+(R()-.5)*step*.8, pz=z+(R()-.5)*step*.8; const d=distWalk(px,pz);
      if(d<(D.float?16:13)||d>60||inCamStrip(px,pz)) continue; if(R()<.55) continue; if(d>farF||R()>keepF) continue; const t=floors[Math.floor(R()*floors.length)];
      const y=D.float?b.y0-14+R()*(b.y1-b.y0+20):fy; const cap=d<30?14:26; // big set pieces only far from the lanes
      place.push([t[0]+'_lo',px,y,pz,capScale(t[0],t[1]*(.75+R()*.5)*(1+Math.min(1,d/40)*.8),cap),R()*6.28]); } }   /* _lo = no shadow (far valley props) */
  /* build in 80 m cells: every cell's instanced meshes get one bounding sphere and are hidden when it is off screen (three can't cull
     an InstancedMesh by its instances, so before this every prop was drawn every frame, mostly twice with the shadow pass) */
  LV.cull=[]; const cells={}; place.forEach(p=>{ const k=Math.floor(p[1]/80)+','+Math.floor(p[3]/80); (cells[k]=cells[k]||[]).push(p); });
  for(const k in cells){ const before=new Set(World.root.children); try{ RR_nkitBuild(cells[k]); }catch(e){ console.warn('[LVX] dress',e); continue; }
    const box=new THREE.Box3(), tb=new THREE.Box3(), m4=new THREE.Matrix4(); const ims=[];
    World.root.children.forEach(c=>{ if(before.has(c)||!c.isInstancedMesh) return; ims.push(c); const g=c.geometry; if(!g.boundingBox) g.computeBoundingBox();
      for(let i=0;i<c.count;i++){ c.getMatrixAt(i,m4); tb.copy(g.boundingBox).applyMatrix4(m4); box.union(tb); } });
    if(ims.length&&!box.isEmpty()){ const sp=box.getBoundingSphere(new THREE.Sphere()); ims.forEach(im=>im.frustumCulled=false); LV.cull.push({ims,sp}); } }
  LV.dressCount=place.length; };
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
      if(W>=6.5&&L>=6&&R()<.8){ pads++; const n=2+(R()<.45?1:0); const roll=R(); const ax=ew?'x':'z';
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
  const _t=LV.hzTick; LV.hzTick=function(dt){ _t(dt); if(!LV.cull||!LV.cull.length) return; camera.updateMatrixWorld(); PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); FR.setFromProjectionMatrix(PM);
    for(const c of LV.cull){ const v=FR.intersectsSphere(c.sp); if(c.v!==v){ c.v=v; c.ims.forEach(im=>im.visible=v); } } };
})();
