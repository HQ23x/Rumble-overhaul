// ---------------- Blender obstacle kit (assets/models/props/lvx_obstacles.glb, tools/blender/obstacle_kit.py) ----------------
// After every LVX build the code-built hazard visuals are dressed with the kit models: the original meshes keep their
// transforms and animation (the mechanics move them), only their own drawing is hidden and a kit clone rides as a child.
(function(){ const LV=window.LVX; const HZ=LV.HZ;
  const KIT={ready:false,parts:{}}; LV.OBS=KIT;
  const INV=new THREE.MeshBasicMaterial({visible:false}); INV.userData.rr44=true;
  function load(){ if(!THREE.GLTFLoader){ setTimeout(load,500); return; }
    new THREE.GLTFLoader().load('assets/models/props/lvx_obstacles.glb',g=>{
      g.scene.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; o.userData.rr44=true; o.userData.rr44Skinned=true;
        (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ m.userData.rr44=true; if(/Glow|Eye/.test(m.name)) m.toneMapped=false; }); } });
      g.scene.children.forEach(o=>{ if(/^O_/.test(o.name)) KIT.parts[o.name]=o; });
      KIT.ready=true; if(LV.on) try{ LV.dressObs(); }catch(e){ console.warn('[LVX] obs',e); } },undefined,()=>{ KIT.failed=true; }); }
  load();
  const get=n=>{ const s=KIT.parts[n]; if(!s) return null; const c=s.clone(); c.position.set(0,0,0); c.rotation.set(0,0,0); c.scale.set(1,1,1);
    c.traverse(o=>{ o.userData.lvx=true; o.userData.rr44=true; o.userData.rr44Skinned=true; }); return c; };
  const hide=m=>{ if(m&&m.isMesh) m.material=INV; };
  const wrap=(host,n,fn)=>{ if(!host||host.userData.lvObs) return null; const c=get(n); if(!c) return null; host.userData.lvObs=true; if(fn) fn(c); host.add(c); return c; };
  LV.dressObs=function(){ if(!KIT.ready||!LV.on) return; const th=(LV.L&&LV.L.theme)||'jungle';
    const soft=/jungle|marsh|crystal/.test(th), heavy=/factory|clock|core|citadel/.test(th);
    HZ.springs.forEach(s=>{ const base=s.cap.parent&&s.cap.parent.children[0]; const k=soft?'Mush':'Pad';
      if(base&&base!==s.cap&&wrap(base,'O_SpringBase_'+k)) hide(base); if(wrap(s.cap,'O_SpringCap_'+k)) hide(s.cap); });
    HZ.buttons.forEach(b=>{ const base=b.cap.parent&&b.cap.parent.children[0]; if(base&&base!==b.cap&&wrap(base,'O_ButtonBase')) hide(base); });
    HZ.fire.forEach(h=>{ if(h.vent&&wrap(h.mesh,'O_Vent')) hide(h.vent);
      if(h.fl&&!h.fl.userData.lvCore){ h.fl.userData.lvCore=true; const core=new THREE.Mesh(new THREE.ConeGeometry(.28,2.6,10,1,true),new THREE.MeshBasicMaterial({color:0xfff0a0,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false})); core.material.userData.rr44=true; core.position.y=-.35; h.fl.add(core); } });
    HZ.spikes.forEach(h=>{ h.sp.children.forEach(c=>{ if(wrap(c,'O_Spike')) hide(c); }); });
    HZ.crusher.forEach(h=>{ const blk=h.g.children[0]; if(h.g.userData.lvObs) return; const c=get(heavy?'O_Crusher_Metal':'O_Crusher_Stone'); if(!c) return;
      c.position.set((h.r.x0+h.r.x1)/2,0,(h.r.z0+h.r.z1)/2); c.scale.set((h.r.x1-h.r.x0)/2.2,1,(h.r.z1-h.r.z0)/2.2); h.g.add(c); h.g.userData.lvObs=true; hide(blk); });
    HZ.blades.forEach(h=>{ if(h.piv.userData.lvObs) return; const c=get('O_Ram'); if(!c) return; if(h.ax==='x') c.rotation.y=Math.PI/2;
      h.piv.children.slice().forEach(hide); h.piv.add(c); h.piv.userData.lvObs=true; });
    HZ.rollers.forEach(h=>{ if(h.look!=='log'&&h.look!=='barrel') return; wrap(h.vis,h.look==='barrel'?'O_Barrel':'O_Log',c=>c.scale.set(h.rad,h.len,h.rad))&&hide(h.vis); });
    HZ.orbits.forEach(h=>{ if(wrap(h.hub,'O_Gear')) hide(h.hub); if(wrap(h.arm,'O_Arm',c=>c.scale.set(1,h.R,1))) hide(h.arm); });
    HZ.droppers.forEach(d=>{ const n=d.look==='icicle'?'O_Icicle':d.look==='rivet'?'O_Rivet':'O_Stalactite'; if(wrap(d.obj,n)) hide(d.obj); });
  };
})();
