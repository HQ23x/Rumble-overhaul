// ---------------- Blender obstacle kit (assets/models/props/lvx_obstacles.glb, tools/blender/obstacle_kit.py) ----------------
// After every LVX build the code-built hazard visuals are dressed with the kit models: the original meshes keep their
// transforms and animation (the mechanics move them), only their own drawing is hidden and a kit clone rides as a child.
(function(){ const LV=window.LVX; const HZ=LV.HZ;
  const KIT={ready:false,parts:{}}; LV.OBS=KIT;
  const INV=new THREE.MeshBasicMaterial({visible:false}); INV.userData.rr44=true;
  function load(){ if(!THREE.GLTFLoader){ setTimeout(load,500); return; }
    new THREE.GLTFLoader().load('assets/models/props/lvx_obstacles.glb',g=>{
      g.scene.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; o.userData.rr44=true; o.userData.rr44Skinned=true;
        (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ m.userData.rr44=true; if(/Glow|Eye/.test(m.name)) m.toneMapped=false; else if(LV.detailMat) LV.detailMat(m,/Stone|Boulder|Crust/.test(m.name)?'rock':'kit'); }); } });
      g.scene.children.forEach(o=>{ if(/^O_/.test(o.name)) KIT.parts[o.name]=o; });
      KIT.ready=true; if(LV.on) try{ LV.dressObs(); }catch(e){ console.warn('[LVX] obs',e); } },undefined,()=>{ KIT.failed=true; }); }
  load();
  const get=n=>{ const s=KIT.parts[n]; if(!s) return null; const c=s.clone(); c.position.set(0,0,0); c.rotation.set(0,0,0); c.scale.set(1,1,1);
    c.traverse(o=>{ o.userData.lvx=true; o.userData.rr44=true; o.userData.rr44Skinned=true; }); return c; };
  const geo=n=>{ const s=KIT.parts[n]; if(!s) return null; const m=s.isMesh?s:s.children.find(c=>c.isMesh); return m?m.geometry:null; }; KIT.geo=geo;
  const regeo=(m,n,sx,sy,sz)=>{ if(!m||m.userData.lvGeo) return false; const g=geo(n); if(!g) return false; m.geometry=g; m.userData.lvGeo=true; if(sx!=null) m.scale.set(sx,sy,sz); return true; };
  const hide=m=>{ if(m&&m.isMesh) m.material=INV; };
  const wrap=(host,n,fn)=>{ if(!host||host.userData.lvObs) return null; const c=get(n); if(!c) return null; host.userData.lvObs=true; if(fn) fn(c); host.add(c); return c; };
  LV.dressObs=function(){ if(!KIT.ready||!LV.on) return; const th=(LV.L&&LV.L.theme)||'jungle';
    const soft=/jungle|marsh|crystal/.test(th), heavy=/factory|clock|core|citadel/.test(th);
    HZ.springs.forEach(s=>{ const base=s.cap.parent&&s.cap.parent.children[0]; const k=soft?'Mush':'Pad';
      const sc=c=>c.scale.multiplyScalar(s.K||1); if(base&&base!==s.cap&&wrap(base,'O_SpringBase_'+k,sc)) hide(base); if(wrap(s.cap,'O_SpringCap_'+k,sc)) hide(s.cap); });
    HZ.buttons.forEach(b=>{ const base=b.cap.parent&&b.cap.parent.children[0]; if(base&&base!==b.cap&&wrap(base,'O_ButtonBase')) hide(base); });
    HZ.fire.forEach(h=>{ if(h.vent&&wrap(h.mesh,'O_Vent')) hide(h.vent);
      if(h.fl&&!h.fl.userData.lvCore){ h.fl.userData.lvCore=true; const core=new THREE.Mesh(new THREE.ConeGeometry(.28,2.6,10,1,true),new THREE.MeshBasicMaterial({color:0xfff0a0,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false})); core.material.userData.rr44=true; core.position.y=-.35; h.fl.add(core); } });
    HZ.spikes.forEach(h=>{ h.sp.children.forEach(c=>{ if(wrap(c,'O_Spike')) hide(c); }); });
    HZ.crusher.forEach(h=>{ const blk=h.g.children[0]; if(h.g.userData.lvObs) return; const c=get(heavy?'O_Crusher_Metal':'O_Crusher_Stone'); if(!c) return;
      c.position.set((h.r.x0+h.r.x1)/2,0,(h.r.z0+h.r.z1)/2); c.scale.set((h.r.x1-h.r.x0)/2.2,1,(h.r.z1-h.r.z0)/2.2); h.g.add(c); h.g.userData.lvObs=true; hide(blk); });
    HZ.blades.forEach(h=>{ if(h.piv.userData.lvObs) return; const c=get('O_Ram'); if(!c) return; if(h.ax==='x') c.rotation.y=Math.PI/2;
      h.piv.children.slice().forEach(hide); h.piv.add(c); h.piv.userData.lvObs=true;
      /* gantry so the ram hangs from something: two iron posts on the lane edges + a beam over the pivot */
      const W=Math.max(1.2,(h.w||4)/2-.25), lat=h.ax==='z'?'x':'z', fr=new THREE.Group(); fr.userData.rr44=true; fr.userData.rr44Skinned=true;
      for(const sgn of [-1,1]){ const po=get('O_Post'); if(!po) break; po.position.set(h.p.x+(lat==='x'?sgn*W:0),h.top,h.p.z+(lat==='z'?sgn*W:0)); fr.add(po); }
      const be=get('O_Beam'); if(be){ be.scale.x=2*W+.5; if(lat==='z') be.rotation.y=Math.PI/2; be.position.set(h.p.x,h.top+6.2+.17,h.p.z); fr.add(be); }
      if(fr.children.length){ fr.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); LV.reg(fr); } });
    HZ.rollers.forEach(h=>{ if(h.look!=='log'&&h.look!=='barrel') return; wrap(h.vis,h.look==='barrel'?'O_Barrel':'O_Log',c=>c.scale.set(h.rad,h.len,h.rad))&&hide(h.vis); });
    HZ.orbits.forEach(h=>{ if(wrap(h.hub,'O_Gear')) hide(h.hub); if(wrap(h.arm,'O_Arm',c=>c.scale.set(1,h.R,1))) hide(h.arm); });
    HZ.droppers.forEach(d=>{ const n=d.look==='icicle'?'O_Icicle':d.look==='rivet'?'O_Rivet':'O_Stalactite'; if(wrap(d.obj,n)) hide(d.obj); });
    // ---- pass 5: no primitive left. Glow parts borrow kit geometry but keep the game's material (colour logic stays).
    const bb=m=>{ m.geometry.computeBoundingBox(); const b=m.geometry.boundingBox; return {W:b.max.x-b.min.x,D:b.max.z-b.min.z,cx:(b.max.x+b.min.x)/2,cz:(b.max.z+b.min.z)/2,top:b.max.y}; };
    const tint=(c,body,glow)=>c.traverse(o=>{ if(!o.isMesh) return; o.material=o.material.clone(); o.material.userData.rr44=true; o.material.userData.lvDetail=false; if(!/Glow/.test(o.material.name)&&LV.detailMat) LV.detailMat(o.material,'kit');
      if(/SlabBody|SlabTop/.test(o.material.name)&&body!=null){ const k=new THREE.Color(body); o.material.color.copy(k).multiplyScalar(/Top/.test(o.material.name)?.5:.78); }
      if(/SlabGlow/.test(o.material.name)&&glow!=null){ o.material.color.setHex(glow); o.material.emissive&&o.material.emissive.setHex(glow); o.material.toneMapped=false; } });
    [...HZ.phase,...HZ.timed,...HZ.orbits].forEach(h=>{ if(!h.g) return; const u=h.g.userData, fb=u.fb; if(!fb||fb.userData.lvObs) return; const d=bb(fb);
      if(wrap(fb,'O_Slab',c=>{ c.position.set(d.cx,d.top,d.cz); c.scale.set(d.W/3,1,d.D/4); tint(c,u.col,u.glow); })) hide(fb);
      regeo(u.edge,'O_Trim',d.W/3,1,d.D/4);
      const sg=geo('O_Slab'); if(sg&&u.ghost&&!u.ghost.userData.lvGeo){ u.ghost.geometry=sg; u.ghost.userData.lvGeo=true; u.ghost.position.y+=.25; u.ghost.scale.set(d.W/3,1,d.D/4); } });
    HZ.strips.forEach(s=>regeo(s.st,'O_Trim',(s.W+.1)/3,1.5,(s.D+.1)/4));
    HZ.buttons.forEach(b=>regeo(b.cap,'O_ButtonCap'));
    HZ.push.forEach(h=>regeo(h.vis,'O_Jet',2.1,4.4/6,2.1));
    HZ.sink.forEach(h=>{ const u=h.g.userData, vis=u.fb; if(!vis) return;
      if(h.look==='lily'){ if(wrap(vis,'O_LilyPad',c=>{ c.position.y=.09; c.scale.set(u.rr,1,u.rr); c.rotation.y=(h.r.x0*7.3+h.r.z0*3.1)%6.28; })) hide(vis);
        if(u.fl&&regeo(u.fl,'O_Lotus',1.25,1.25,1.25)) u.fl.position.y=h.top-.01; }
      else { const n=h.vcol===0xe8f2fa?'O_Sink_Snow':h.vcol===0x5a4a2a?'O_Sink_Mud':'O_Sink_Sand'; const d=bb(vis);
        if(wrap(vis,n,c=>{ c.position.set(d.cx,d.top,d.cz); c.scale.set(d.W/3,1,d.D/3); c.rotation.y=0; })) hide(vis); } });
    HZ.rollers.forEach(h=>{ if(h.look!=='snow'&&h.look!=='boulder') return; wrap(h.vis,h.look==='snow'?'O_Snowball':'O_Boulder',c=>c.scale.setScalar(h.rad))&&hide(h.vis); });
    HZ.updrafts.forEach(h=>{ if(h.base&&wrap(h.base,'O_FanBase',c=>{ c.position.set(h.x,h.top,h.z); const bl=get('O_FanBlades'); if(bl){ bl.position.y=.1; c.add(bl); SPIN.push([bl,'y',9]); } })) hide(h.base);
      regeo(h.cyl,'O_Jet',1.6,(h.h+2)/6,1.6); h.rings.forEach((r,i)=>{ if(regeo(r,'O_Swirl')){ r.rotation.set(0,i*1.3,0); SPIN.push([r,'y',2.2]); } }); });
    HZ.geysers.forEach(h=>{ if(h.vent&&wrap(h.vent,'O_Geyser',c=>c.position.set(h.x,h.top,h.z))) hide(h.vent); regeo(h.jet,'O_Jet'); });
    HZ.spikes.forEach(h=>{ const pl=h.sp.parent&&h.sp.parent.children[0]; if(!pl||pl===h.sp) return; const d=bb(pl);
      if(wrap(pl,'O_SpikePlate',c=>{ c.position.set(d.cx,d.top-.06,d.cz); c.scale.set(d.W,1,d.D); })) hide(pl); });
    (LV.belts||[]).forEach(b=>{ if(b.dressed||!b.r) return; b.dressed=true; const r=b.r, W=r.x1-r.x0, D=r.z1-r.z0, cx=(r.x0+r.x1)/2, cz=(r.z0+r.z1)/2;
      const put=(n,x,y,z,ry,sz)=>{ const c=get(n); if(!c) return; c.position.set(x,y,z); c.rotation.y=ry; if(sz) c.scale.z=sz; LV.reg(c); };
      if(b.axis==='z'){ put('O_BeltRail',r.x0+.11,b.top,cz,0,D); put('O_BeltRail',r.x1-.11,b.top,cz,0,D); for(const z of [r.z0+.2,r.z1-.2]) { const c=get('O_BeltRoller'); if(c){ c.position.set(cx,b.top-.22,z); c.scale.x=W-.3; LV.reg(c); SPIN.push([c,'x',b.spd/.3]); } } }
      else { put('O_BeltRail',cx,b.top,r.z0+.11,Math.PI/2,W); put('O_BeltRail',cx,b.top,r.z1-.11,Math.PI/2,W); for(const x of [r.x0+.2,r.x1-.2]){ const c=get('O_BeltRoller'); if(c){ c.position.set(x,b.top-.22,cz); c.rotation.y=Math.PI/2; c.scale.x=D-.3; LV.reg(c); SPIN.push([c,'x',b.spd/.3]); } } } });
    // ---- mech3: sweepers, cannons, gates, tide water
    (HZ.sweepers||[]).forEach(s=>{ const post=s.g.children[0]; if(post&&wrap(post,'O_SweepPost',c=>c.position.y=-.55)) hide(post); const cap=s.g.children[2]; if(cap&&cap.isMesh&&!cap.userData.lvUp){ cap.userData.lvUp=true; cap.position.y=1.12; cap.scale.set(.8,.6,.8); }
      const n=s.look==='blade'?'O_SweepBlade':s.look==='beam'?'O_SweepBeam':'O_SweepLog'; if(wrap(s.bar,n,c=>c.scale.set(2*s.R,1,1))) hide(s.bar); });
    (HZ.cannons||[]).forEach(c=>{ const base=c.g.children[0]; if(base&&wrap(base,'O_CannonBase',k=>k.position.y=-.2)) hide(base);
      if(wrap(c.tube,'O_CannonTube')){ hide(c.tube); c.g.traverse(o=>{ if(o.isMesh&&o.geometry&&o.geometry.type==='TorusGeometry') o.visible=false; }); } });
    (HZ.gates||[]).forEach(h=>{ h.g.children.forEach(o=>{ if(!o.isMesh||o===h.lamp||o.userData.lvObs) return; const t=o.geometry&&o.geometry.type;
      if(t==='CylinderGeometry'){ const hh=(o.geometry.parameters.height||3.4)/3.4; if(wrap(o,'O_GateBar',c=>c.scale.set(1,hh,1))) hide(o); }
      else if(t==='BoxGeometry'){ const p=o.geometry.parameters; const along=p.width>p.depth; if(wrap(o,'O_GateBeam',c=>{ c.scale.set(Math.max(p.width,p.depth),1,1); if(!along) c.rotation.y=Math.PI/2; })) hide(o); } }); });
    if(LV.tide&&LV.tide.planes&&LV.tide.planes.length){ const wm=LV.OBS.waterMat(); LV.tide.planes.forEach(pl=>{ if(pl.mesh.userData.lvWater) return; pl.mesh.userData.lvWater=true; pl.mesh.material=wm; const gp=pl.mesh.geometry.parameters, uv=pl.mesh.geometry.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*gp.width/7,uv.getY(i)*gp.height/7); uv.needsUpdate=true; pl.mesh.renderOrder=2; }); }
    if(World.goal&&World.goal.orb&&regeo(World.goal.orb,'O_Gem')){ const m=World.goal.orb.material; m.emissiveIntensity=.32; m.flatShading=true; m.metalness=.55; m.roughness=.1; m.needsUpdate=true; }
    World.root.traverse(o=>{ if(o.name==='RR_BREAKABLE') o.children.forEach(c=>{ if(c.isMesh&&c.geometry&&c.geometry.type==='TorusGeometry') regeo(c,'O_Halo'); }); });
  };
  /* enemies stand on the floor: models are centred on their middle, so measure the real lowest vertex (skinned pose included)
     the first time each one is visible and lift the model so its feet sit on the platform top */
  const _v=new THREE.Vector3();
  function lowestY(root){ root.updateMatrixWorld(true); let mn=Infinity;
    root.traverse(m=>{ if(!m.isMesh||m.userData.rr47skip) return; for(let p=m;p&&p!==root.parent;p=p.parent) if(!p.visible) return;
      const mm=Array.isArray(m.material)?m.material[0]:m.material; if(!mm||mm.visible===false||mm.side===THREE.BackSide) return;
      const pos=m.geometry&&m.geometry.attributes.position; if(!pos) return; const step=Math.max(1,Math.floor(pos.count/600));
      for(let i=0;i<pos.count;i+=step){ _v.fromBufferAttribute(pos,i); if(m.isSkinnedMesh&&m.boneTransform) m.boneTransform(i,_v); _v.applyMatrix4(m.matrixWorld); if(_v.y<mn) mn=_v.y; } });
    return mn; }
  LV.lowestY=lowestY;
  function groundEnemies(){ for(const e of [...HZ.walkers,...HZ.guards]){ const g=e.g; if(!g||g.userData.lvGround||!g.visible||e.dead) continue;
    const md=e.md||g.children.find(c=>!c.isLight); if(!md) continue; const mn=lowestY(g); if(!isFinite(mn)) continue;
    const off=g.position.y-mn; g.userData.lvGround=true; if(Math.abs(off)>.04&&Math.abs(off)<6) md.position.y+=off+.02; } }
  LV.groundEnemies=groundEnemies;
  const SPIN=[]; LV.OBS.spin=SPIN;
  /* bog/tide water: murky green with soft ripples, scrolled in hzTick; one material shared by every tide plane */
  let WM=null; LV.OBS.waterMat=()=>{ if(WM) return WM; const S=256, cv=document.createElement('canvas'); cv.width=cv.height=S; const x=cv.getContext('2d');
    x.fillStyle='#2f5e50'; x.fillRect(0,0,S,S); let sd=7; const rn=()=>((sd=(sd*16807)%2147483647)/2147483647);
    for(let i=0;i<70;i++){ const cx=rn()*S, cy=rn()*S, r=6+rn()*26; for(const ox of [-S,0,S]) for(const oy of [-S,0,S]){ x.strokeStyle='rgba(170,230,200,'+(.05+rn()*.12)+')'; x.lineWidth=1+rn()*2; x.beginPath(); x.ellipse(cx+ox,cy+oy,r,r*.55,0,0,6.283); x.stroke(); } }
    for(let i=0;i<140;i++){ x.fillStyle='rgba(220,255,230,'+(rn()*.18)+')'; x.fillRect(rn()*S,rn()*S,1+rn()*3,1); }
    const t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; 
    WM=new THREE.MeshStandardMaterial({map:t,color:0xbfe8d0,transparent:true,opacity:.84,roughness:.12,metalness:.05,emissive:0x0e2a22,depthWrite:false}); WM.userData.rr44=true; return WM; };
  LV.OBS.waterTick=dt=>{ if(WM&&WM.map){ WM.map.offset.x+=dt*.012; WM.map.offset.y+=dt*.007; } };
  const _hc=LV.hzClear; LV.hzClear=function(){ _hc(); SPIN.length=0; };
  const _ht=LV.hzTick; LV.hzTick=function(dt){ _ht(dt); try{ groundEnemies(); }catch(_){} for(const [o,ax,v] of SPIN) o.rotation[ax]+=v*dt; LV.OBS.waterTick(dt); for(const s of HZ.shots) if(s.m.userData.spin){ s.m.rotation.y+=dt*7; s.m.rotation.x+=dt*4; } };
})();
