// ---------------- LVX mechanics 2: world signature mechanics ----------------
// phase platforms, switches + timed/permanent bridges, sinking pads, rollers, updrafts, geysers, orbiting platforms,
// droppers (icicles / stalactites / rivets), divers, darkness with a lantern, slick ice.
(function(){
const LV=window.LVX, TH=LV.TH, collider=LV.collider, reg=LV.reg, child=LV.child, fbBox=LV.fbBox, per=LV.per, HZ=LV.HZ;
Object.assign(HZ,{phase:[],buttons:[],timed:[],sink:[],rollers:[],updrafts:[],geysers:[],orbits:[],droppers:[],divers:[]});
LV.sw={};
const T=()=>LV.THEMES[LV.L.theme]||LV.THEMES.jungle;
const glowMat=(c,o)=>{ const m=new THREE.MeshBasicMaterial(Object.assign({color:c},o||{})); m.userData.rr44=true; return m; };
const ghostMat=c=>glowMat(c,{transparent:true,opacity:.22,depthWrite:false});
const model=(name)=>{ try{ return window.RR51?RR51.make(name):null; }catch(_){ return null; } };
function slabVis(r,top,col,glow){ const g=new THREE.Group(); g.userData.col=col; g.userData.glow=glow; g.userData.r=r; g.userData.top=top; const b=fbBox(r.x0,r.x1,top-.5,top,r.z0,r.z1,col,col); g.add(b); g.userData.fb=b;
  const e=new THREE.Mesh(new THREE.BoxGeometry(r.x1-r.x0+.06,.08,r.z1-r.z0+.06),glowMat(glow)); e.position.set((r.x0+r.x1)/2,top-.25,(r.z0+r.z1)/2); g.add(e); g.userData.edge=e;
  const gh=new THREE.Mesh(new THREE.BoxGeometry(r.x1-r.x0,.5,r.z1-r.z0),ghostMat(glow)); gh.position.set((r.x0+r.x1)/2,top-.25,(r.z0+r.z1)/2); gh.visible=false; g.add(gh); g.userData.ghost=gh; return g; }

const B0=LV.Builder; LV.Builder=function(L){ const B=B0(L);
  const mk=(len,o)=>{ o=o||{}; const gap=o.gap||0, dy=o.dy||0, w=o.w||B.c.w, off=o.off||0, top=B.c.y+dy, r=B.rect(gap,gap+len,off-w/2,off+w/2); return {gap,dy,w,off,top,r,len}; };
  const land=(m,o,c)=>{ const jo=B.jumpOpts(m.gap,m.dy); let cc=c; if(B.c._nextWait){ const a=B.c._nextWait, b=c; cc=b?()=>a()&&b():a; } B.c._nextWait=null;
    return B.wp(Math.min(m.gap+1.3,m.gap+m.len/2),m.off,m.top,Object.assign(jo,cc?{c:cc}:{},o.wpo||{})); };
  const fin=(m,col,kind,o,noApples)=>{ B.walk(m.r,m.top); B.zone(m.r,m.top); if(!noApples&&m.gap>1.2&&o.apples!==false) B.arcApples(m.gap,m.dy,m.off);
    const endWp=m.len>3.4?B.wp(m.gap+m.len-1.2,m.off,m.top):null; B.adv(m.gap+m.len); B.c.y=m.top; B.c.lat=m.off; B.last={col,r:m.r,top:m.top,len:m.len,kind,endWp}; };

  // ---- phase platform: solid for `on` s of every `period` s (flickers its last .6 s), a ghost outline otherwise
  B.phase=(len,o)=>{ o=o||{}; const m=mk(len,o), P=o.period||3.2, on=o.on||1.9, ph=o.phase||0;
    const col=collider(m.r.x0,m.r.x1,m.top-TH,m.top,m.r.z0,m.r.z1); const g=slabVis(m.r,m.top,o.color||T().mech,o.glow||T().glow); child(col.mesh,g);
    const h={...col,g,P,on,ph,solidNow:true}; HZ.phase.push(h); B.piece({t:'mech',x0:m.r.x0,x1:m.r.x1,z0:m.r.z0,z1:m.r.z1,top:m.top,phase:1});
    land(m,o,()=>{ const u=per(LV.t,ph,P); return u<on-1.4; }); fin(m,col,'phase',o);
    B.last.phaseOk=()=>{ const u=per(LV.t,ph,P); return u<on-.7; }; return B; };
  // ---- a floor button on the current platform: step on it to switch `id` on (timed bridges appear / gates open)
  B.button=(a,id,o)=>{ o=o||{}; const p=B.pt(a,B.c.lat), top=B.last.top; const g=new THREE.Group();
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.8,.9,.16,18),LV.mat(0x4a4a50,{vertexColors:false})); base.position.set(p.x,top+.08,p.z); g.add(base);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.2,18),glowMat(o.color||0xff4a3a)); cap.position.set(p.x,top+.22,p.z); g.add(cap); reg(g);
    HZ.buttons.push({x:p.x,z:p.z,top,id,cap,col:o.color||0xff4a3a,dur:o.dur||0}); B.piece({t:'button',x:p.x,z:p.z,top});
    B.hzw(B.wpAt(a,B.c.lat,top,{r:.6})); return B; };
  // ---- timed platform: solid only while switch `id` is on (dur s after the press; dur 0 = stays on for good)
  B.timed=(len,id,o)=>{ o=o||{}; const m=mk(len,o);
    const col=collider(m.r.x0,m.r.x1,m.top-TH,m.top,m.r.z0,m.r.z1); const g=slabVis(m.r,m.top,o.color||T().mech,o.glow||0x7af0ff); child(col.mesh,g);
    const h={...col,g,id,dur:o.dur||0,isOn:true}; HZ.timed.push(h); B.piece({t:'mech',x0:m.r.x0,x1:m.r.x1,z0:m.r.z0,z1:m.r.z1,top:m.top,timed:1});
    land(m,o,()=>LV.swOn(id,1.2)); fin(m,col,'timed',o); return B; };
  LV.swOn=(id,need)=>{ const s=LV.sw[id]; if(s==null) return false; const b=HZ.buttons.find(b=>b.id===id); const dur=b?b.dur:0; return !dur||LV.t-s<dur-(need||0); };
  // ---- sinking pad (lily pad / sand / slush): sinks while you stand on it, gives way after `hold` s, floats back up
  B.sink=(len,o)=>{ o=o||{}; const m=mk(len,o);
    const col=collider(m.r.x0,m.r.x1,m.top-TH,m.top,m.r.z0,m.r.z1); const g=new THREE.Group();
    const look=o.look||'lily'; let vis;
    if(look==='lily'){ const rr=Math.min(m.r.x1-m.r.x0,m.r.z1-m.r.z0)/2+.2; vis=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr*.96,.18,22,1,false,0,Math.PI*1.86),LV.mat(0x4e8a2e,{vertexColors:false,roughness:.6}));
      vis.position.set((m.r.x0+m.r.x1)/2,m.top-.09,(m.r.z0+m.r.z1)/2); const fl=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),glowMat(0xffa8d8)); fl.position.set(vis.position.x+rr*.4,m.top+.15,vis.position.z-rr*.3); g.add(fl); g.userData.fl=fl; g.userData.rr=rr; }
    else { vis=fbBox(m.r.x0,m.r.x1,m.top-.6,m.top,m.r.z0,m.r.z1,o.color||0xc8a870,o.color||0xd8b880); }
    g.add(vis); g.userData.fb=vis; child(col.mesh,g);
    const h={...col,g,look,vcol:o.color,r:m.r,top:m.top,home:col.mesh.position.clone(),hold:o.hold||1.4,t:0,st:0,depth:o.depth||.9}; HZ.sink.push(h); B.piece({t:'sink',x0:m.r.x0,x1:m.r.x1,z0:m.r.z0,z1:m.r.z1,top:m.top,look});
    land(m,o,null).quick=1; fin(m,col,'sink',o); return B; };
  // ---- roller: a log / snowball / barrel that rolls back down the path every `period` s from b to a (jump it or spin-smash it)
  B.roller=(a,b,o)=>{ o=o||{}; const top=B.last.top, ax=LV.DIRS[B.c.dir].ax; const pa=B.pt(a,B.c.lat), pb=B.pt(b,B.c.lat), rad=o.r||.75;
    const look=o.look||'log'; let vis;
    if(look==='snow'||look==='boulder'){ vis=new THREE.Mesh(new THREE.IcosahedronGeometry(rad,look==='snow'?2:1),LV.mat(look==='snow'?0xf4f8ff:0x9a8468,{vertexColors:false,roughness:.85,flatShading:look==='boulder'})); }
    else if(look==='barrel'){ vis=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,B.c.w*.7,16),LV.mat(0x8a5a32,{vertexColors:false})); if(ax==='z') vis.rotation.z=Math.PI/2; else vis.rotation.x=Math.PI/2; }
    else { vis=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,B.c.w*.8,14),LV.mat(0x6a4a2a,{vertexColors:false})); if(ax==='z') vis.rotation.z=Math.PI/2; else vis.rotation.x=Math.PI/2; }
    const g=new THREE.Group(); g.add(vis); reg(g);
    const h={len:B.c.w*(look==='barrel'?.7:.8),g,vis,ax,a:pa[ax],b:pb[ax],other:ax==='x'?pa.z:pa.x,top,rad,period:o.period||3.4,ph:o.phase||0,spd:o.spd||6,pos:pb[ax],dead:0,look};
    HZ.rollers.push(h); B.piece({t:'enemy',kind:'roller',x:pb.x,z:pb.z,top}); return B; };
  // ---- updraft: a column of rising air that carries you up `h` metres (steer out at the top)
  B.updraft=(a,o)=>{ o=o||{}; const p=B.pt(a,B.c.lat), top=B.last.top, h=o.h||8;
    const cyl=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.3,h+2,18,1,true),glowMat(o.color||0xe8fbff,{transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide})); cyl.position.set(p.x,top+(h+2)/2,p.z); reg(cyl);
    const rings=[]; for(let i=0;i<5;i++){ const r=new THREE.Mesh(new THREE.TorusGeometry(1.1,.05,6,24),glowMat(o.color||0xffffff,{transparent:true,opacity:.5})); r.rotation.x=Math.PI/2; r.position.set(p.x,top+i*h/5,p.z); reg(r); rings.push(r); }
    const base=fbBox(p.x-1.1,p.x+1.1,top,top+.15,p.z-1.1,p.z+1.1,0x5a5a5a,0x7a7a7a); reg(base);
    HZ.updrafts.push({x:p.x,z:p.z,top,h,cyl,rings,base}); B.piece({t:'updraft',x:p.x,z:p.z,top,h});
    B.launchw(B.wpAt(a,B.c.lat,top,{r:.7,spring:1,hold:()=>Player.pos.y>top+h-1.4})); return B; };
  // ---- geyser / steam vent: blasts up every `period` s (on .9 s) and launches you `pow`
  B.geyser=(a,o)=>{ o=o||{}; const p=B.pt(a,B.c.lat), top=B.last.top, P=o.period||3, ph=o.phase||0, pow=o.pow||18;
    const vent=fbBox(p.x-.7,p.x+.7,top,top+.18,p.z-.7,p.z+.7,0x4a4440,0x3a3430); reg(vent);
    const jet=new THREE.Mesh(new THREE.CylinderGeometry(.55,.85,6,14,1,true),glowMat(o.color||0xf0f8ff,{transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide})); jet.position.set(p.x,top+3,p.z); reg(jet);
    const h={x:p.x,z:p.z,top,P,ph,pow,jet,vent,on:false}; HZ.geysers.push(h); B.piece({t:'geyser',x:p.x,z:p.z,top});
    B.launchw(B.wpAt(a-1.7,B.c.lat,top,{r:.6,c:()=>{ const u=per(LV.t,ph,P); return u>P-.75&&u<P-.25; }}));
    B.wp(a,B.c.lat,top,{r:.7,spring:1,launch:1}); B.c._launch=true; return B; };
  // ---- orbiting platform: circles in the vertical plane along the path (a ferris / gear tooth); ride it from low-near to high-far
  B.orbit=(len,o)=>{ o=o||{}; const m=mk(len,o), R=o.r||2.6, spd=o.spd||.9, ph=o.phase||0, ax=LV.DIRS[B.c.dir].ax, s=LV.DIRS[B.c.dir].s;
    const col=collider(m.r.x0,m.r.x1,m.top-TH,m.top,m.r.z0,m.r.z1); const g=slabVis(m.r,m.top,o.color||T().mech,o.glow||T().glow); child(col.mesh,g);
    const ctr=col.mesh.position.clone(); ctr.y=col.mesh.position.y+R; // centre of the circle; the platform's lowest point is m.top
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.5,12),LV.mat(0x6a5a4a,{vertexColors:false})); hub.rotation[ax==='x'?'x':'z']=Math.PI/2; hub.position.copy(ctr); hub.position[ax==='x'?'z':'x']+=-(m.w/2+.4)*(ax==='x'?1:1); reg(hub);
    const arm=new THREE.Mesh(new THREE.BoxGeometry(.16,R,.16),LV.mat(0x8a7a5a,{vertexColors:false})); reg(arm);
    const h={...col,g,ctr,R,spd,ph,ax,s,hub,arm,ang:0,w:m.w}; HZ.orbits.push(h); B.piece({t:'mech',x0:m.r.x0,x1:m.r.x1,z0:m.r.z0,z1:m.r.z1,top:m.top,orbit:1,R});
    const along=()=>s*(h.mesh.position[ax]-ctr[ax]), hy=()=>h.mesh.position.y+TH/2;
    // board near the bottom (coming toward the far side), leave near the top-far quarter
    LV.route.push({x:ax==='x'?()=>h.mesh.position.x:B.pt(m.gap+m.len/2,m.off).x,z:ax==='z'?()=>h.mesh.position.z:B.pt(m.gap+m.len/2,m.off).z,y:hy,j:1,r:1.4,
      c:(pw=>pw?()=>pw()&&hy()<m.top+.9&&along()<-.2:()=>hy()<m.top+.9&&along()<-.2)((()=>{ const w=B.c._nextWait; B.c._nextWait=null; return w; })())});
    B.walk({x0:m.r.x0-(ax==='x'?R:0),x1:m.r.x1+(ax==='x'?R:0),z0:m.r.z0-(ax==='z'?R:0),z1:m.r.z1+(ax==='z'?R:0)},m.top,m.top+2*R);
    B.zone({x0:m.r.x0-R,x1:m.r.x1+R,z0:m.r.z0-(ax==='z'?R:0),z1:m.r.z1+(ax==='z'?R:0)},m.top);
    B.adv(m.gap+m.len); B.c.y=m.top+R; B.c.lat=m.off; B.last={col,r:m.r,top:m.top+R,len:m.len,kind:'orbit'};
    B.c._nextWait=()=>along()>R*.55&&hy()>m.top+R*.7; return B; };
  // ---- dropper: something falls on a marked spot every `period` s (icicle / stalactite / rivet); shadow warns .9 s ahead
  B.dropper=(a,o)=>{ o=o||{}; const p=B.pt(a,B.c.lat), top=B.last.top, P=o.period||3.6, ph=o.phase||0;
    const look=o.look||'icicle'; const col=look==='icicle'?0xcfeeff:look==='rock'?0x8a7a6a:0x9a9aa8;
    const obj=new THREE.Mesh(new THREE.ConeGeometry(.55,1.8,7),LV.mat(col,{vertexColors:false,roughness:look==='icicle'?.2:.8,metalness:look==='rivet'?.6:0})); obj.rotation.x=Math.PI; reg(obj);
    const sh=new THREE.Mesh(new THREE.CircleGeometry(.9,20),glowMat(0x000000,{transparent:true,opacity:0,depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.set(p.x,top+.03,p.z); reg(sh);
    const h={x:p.x,z:p.z,top,P,ph,obj,sh,hy:top+12,look}; HZ.droppers.push(h); B.piece({t:'dropper',x:p.x,z:p.z,top,look});
    B.hzw(B.wpAt(a-1.8,B.c.lat,top,{r:.5,c:()=>{ const u=per(LV.t,ph,P); return u>.55&&u<1.2; }}));
    B.hzw(B.wpAt(a+1.7,B.c.lat,top,{r:.6})); return B; };
  // ---- diver: a bird that hovers high and swoops at you when you pass under it; stomp it at the bottom of the dive
  B.diver=(a,o)=>{ o=o||{}; const p=B.pt(a,B.c.lat), top=B.last.top; const g=new THREE.Group(); const md=model(o.model||'owl'); if(md){ md.scale.multiplyScalar(1.3); g.add(md); } else g.add(fbBox(-.5,.5,-.3,.3,-.4,.4,0x7a5a3a,0x7a5a3a)); reg(g);
    const h={g,md,e:{moving:true,dead:false,state:'fly'},x:p.x,z:p.z,top,hy:top+4.6,y:top+4.6,st:0,t:0,tx:p.x,tz:p.z,dead:0}; HZ.divers.push(h); B.piece({t:'enemy',kind:'diver',x:p.x,z:p.z,top}); return B; };
  return B; };

// ---------------- tick ----------------
const _tick=LV.hzTick; LV.hzTick=function(dt){ _tick(dt); const t=LV.t, P=Player, p=P.pos;
  for(const h of HZ.phase){ const u=per(t,h.ph,h.P), on=u<h.on, warn=on&&u>h.on-.6; if(on!==h.solidNow){ h.solidNow=on; if(on) LV.solidIn(h.solid); else LV.solidOut(h.solid); }
    const fb=h.g.userData.fb; fb.visible=on&&!(warn&&Math.sin(t*40)>0)&&!h.g.userData.art; h.g.userData.ghost.visible=!on; h.g.userData.edge.visible=on; if(h.g.userData.art) h.g.userData.art.visible=on&&!(warn&&Math.sin(t*40)>0); }
  for(const b of HZ.buttons){ const pressed=LV.sw[b.id]!=null&&LV.swOn(b.id,0); b.cap.position.y=b.top+(pressed?.1:.22); b.cap.material.color.setHex(pressed?0x6aff8a:b.col);
    if(!P.dead&&P.grounded&&Math.abs(p.x-b.x)<.9&&Math.abs(p.z-b.z)<.9&&Math.abs(p.y-b.top)<.4){ if(!pressed){ try{ Audio2.chime?Audio2.chime():Audio2.bounce(); Game.camShake(.08); }catch(_){} } LV.sw[b.id]=t; } }
  for(const h of HZ.timed){ const on=LV.swOn(h.id,0), left=(()=>{ const s=LV.sw[h.id]; const b=HZ.buttons.find(b=>b.id===h.id); return (s==null)?-1:(b&&b.dur?b.dur-(t-s):99); })();
    if(on!==!!h.isOn){ h.isOn=on; if(on){ LV.solidIn(h.solid); try{ Particles.spawn(h.mesh.position.x,h.mesh.position.y,h.mesh.position.z,0x7af0ff,10,{spd:3}); }catch(_){} } else LV.solidOut(h.solid); }
    const fl=on&&left<1.6&&Math.sin(t*30)>0; const fb=h.g.userData.fb; fb.visible=on&&!fl&&!h.g.userData.art; if(h.g.userData.art) h.g.userData.art.visible=on&&!fl; h.g.userData.ghost.visible=!on; h.g.userData.edge.visible=on; }
  for(const s of HZ.sink){ const on=P.grounded&&P.standingOn===s.solid;
    if(s.st===0){ if(on){ s.t+=dt; } else s.t=Math.max(0,s.t-dt*.8); const d=-s.depth*Math.min(1,s.t/s.hold)*.6; const ny=s.home.y+d, dy=ny-s.mesh.position.y; s.mesh.position.y=ny; s.solid.c.y=ny; if(on) p.y+=dy;
      if(s.t>=s.hold){ s.st=1; s.t=0; LV.solidOut(s.solid); try{ Audio2.noise(.2,.2,300); }catch(_){} } }
    else { s.t+=dt; s.mesh.position.y=s.home.y-s.depth-Math.min(1.5,s.t); if(s.t>2.4){ s.st=0; s.t=0; s.mesh.position.copy(s.home); s.solid.c.y=s.home.y; LV.solidIn(s.solid); } } }
  for(const r of HZ.rollers){ const u=per(t,r.ph,r.period), life=Math.abs(r.b-r.a)/r.spd; let pos=null;
    if(r.dead>0){ r.dead-=dt; }
    if(u<life&&r.dead<=0){ pos=r.b+(r.a-r.b)*(u/life); }
    r.g.visible=pos!=null; if(pos==null){ r.pos=null; continue; } r.pos=pos;
    const x=r.ax==='x'?pos:r.other, z=r.ax==='z'?pos:r.other; r.g.position.set(x,r.top+r.rad,z); const roll=-(pos-r.b)/r.rad*Math.sign(r.a-r.b);
    if(r.look==='snow'||r.look==='boulder') r.vis.rotation[r.ax==='x'?'z':'x']=roll*(r.ax==='x'?1:-1); else r.vis.rotation.y=roll;
    const latH=(r.look==='snow'||r.look==='boulder')?r.rad+.35:(r.len||3.6)/2+.3, dAl=Math.abs(r.ax==='x'?p.x-x:p.z-z), dLat=Math.abs(r.ax==='x'?p.z-z:p.x-x);
    if(!P.dead&&dAl<r.rad+.35&&dLat<latH&&p.y<r.top+r.rad*2-.1&&p.y+1.6>r.top){
      if(P.spinning){ r.dead=r.period; try{ Particles.spawn(x,r.top+r.rad,z,r.look==='snow'?0xffffff:0x8a6a3a,16,{spd:6}); }catch(_){} }
      else if(P.vel.y<0&&p.y>r.top+r.rad*1.6){ P.vel.y=10; P.grounded=false; }
      else P.hurt({x:r.ax==='x'?Math.sign(r.a-r.b):0,z:r.ax==='z'?Math.sign(r.a-r.b):0}); } }
  for(const u of HZ.updrafts){ u.rings.forEach((r,i)=>{ r.position.y=u.top+((t*2.4+i*u.h/5)%(u.h+1)); r.material.opacity=.5*(1-(r.position.y-u.top)/(u.h+1)); });
    if(!P.dead&&Math.hypot(p.x-u.x,p.z-u.z)<1.25&&p.y>u.top-.3&&p.y<u.top+u.h){ P.vel.y=Math.max(P.vel.y,Math.min(13,6+(u.top+u.h-p.y)*1.4)); P.grounded=false; } }
  for(const g of HZ.geysers){ const u=per(t,g.ph,g.P), on=u<.9, warn=u>g.P-.6; g.on=on; g.jet.visible=on||warn; g.jet.scale.y=on?1:.15; g.jet.position.y=g.top+(on?3:.45); g.jet.material.opacity=on?.55:.3;
    if(on&&!P.dead&&Math.hypot(p.x-g.x,p.z-g.z)<.95&&p.y<g.top+1.2&&p.y>g.top-.3){ P.vel.y=g.pow; P.grounded=false; } }
  for(const o of HZ.orbits){ o.ang=t*o.spd+o.ph; const al=-Math.cos(o.ang)*0+Math.sin(o.ang)*o.R, yy=-Math.cos(o.ang)*o.R; // ang 0 = bottom
    const nx=o.ctr[o.ax]+o.s*al, ny=o.ctr.y+yy, dA=nx-o.mesh.position[o.ax], dY=ny-o.mesh.position.y; o.mesh.position[o.ax]=nx; o.mesh.position.y=ny; o.solid.c[o.ax]=nx; o.solid.c.y=ny;
    if(P.standingOn===o.solid){ p[o.ax]+=dA; p.y+=dY; }
    o.arm.position.copy(o.ctr).lerp(o.mesh.position,.5); o.arm.position[o.ax==='x'?'z':'x']=o.hub.position[o.ax==='x'?'z':'x']; o.arm.lookAt(o.mesh.position.x,o.mesh.position.y,o.mesh.position.z); o.arm.rotateX(Math.PI/2); }
  for(const d of HZ.droppers){ const u=per(t,d.ph,d.P); let y;
    if(u<.35){ y=d.hy-(d.hy-d.top)*(u/.35)**2; } else if(u<.55){ y=d.top+.9; } else { y=d.hy; }
    d.obj.position.set(d.x,y+.9,d.z); d.obj.visible=u<.55||u>d.P-1.0; if(u>d.P-1.0) d.obj.position.y=d.hy+.9-Math.sin(t*50)*.05;
    d.sh.material.opacity=u>d.P-.9?.45*(1-(d.P-u)/.9):u<.35?.45:0;
    if(u>=.3&&u<.36){ if(!d.shook){ d.shook=1; try{ LV.shakeAt(d.x,d.z,.1); }catch(_){} } } else d.shook=0;
    if(u<.4&&!P.dead&&Math.abs(p.x-d.x)<.9&&Math.abs(p.z-d.z)<.9&&p.y+1.6>y&&p.y<y+1.8) P.hurt({x:0,z:1}); }
  for(const d of HZ.divers){ if(d.dead>0){ d.dead-=dt; d.g.visible=false; if(d.dead>0) continue; d.st=0; d.y=d.hy; } d.g.visible=true; if(d.md&&d.md.userData.extra){ try{ d.md.userData.extra(d.e,dt,t); }catch(_){} }
    const dx=p.x-d.x, dz=p.z-d.z;
    if(d.st===0){ d.y=d.hy+Math.sin(t*2.2)*.3; d.cx=d.x; d.cz=d.z; if(Math.hypot(dx,dz)<3.2&&Math.abs(p.y-d.top)<1.5){ d.st=1; d.t=0; d.tx=p.x; d.tz=p.z; } }
    else if(d.st===1){ d.t+=dt; if(d.t<.55){ d.y=d.hy+.6*Math.sin(d.t/.55*Math.PI); } else { const k=Math.min(1,(d.t-.55)/.45); d.y=d.hy-(d.hy-d.top-.5)*k; d.cx=d.x+(d.tx-d.x)*k; d.cz=d.z+(d.tz-d.z)*k; if(k>=1){ d.st=2; d.t=0; } } }
    else { d.t+=dt; if(d.t>.8){ const k=Math.min(1,(d.t-.8)/.8); d.y=d.top+.5+(d.hy-d.top-.5)*k; d.cx+=(d.x-d.cx)*k*.2; d.cz+=(d.z-d.cz)*k*.2; if(k>=1){ d.st=0; } } }
    d.g.position.set(d.cx,d.y,d.cz);
    if(!P.dead&&Math.abs(p.x-d.cx)<1&&Math.abs(p.z-d.cz)<1.1&&Math.abs(p.y+.8-d.y)<1.1){ if(P.vel.y<0&&p.y>d.y-.3||P.spinning){ d.dead=4; P.vel.y=11.5; P.grounded=false; try{ Audio2.bounce(); Particles.spawn(d.cx,d.y,d.cz,0xffe080,14,{spd:5}); }catch(_){} } else P.hurt({x:Math.sign(dx)||1,z:0}); } }
  // darkness: a lantern follows Rumble
  if(LV.darkLight){ LV.darkLight.position.set(p.x,p.y+2.2,p.z+1.2); }
};
const _reset=LV.hzReset; LV.hzReset=function(){ _reset();
  HZ.sink.forEach(s=>{ s.st=0; s.t=0; s.mesh.position.copy(s.home); s.solid.c.y=s.home.y; LV.solidIn(s.solid); });
  HZ.divers.forEach(d=>{ d.dead=0; d.st=0; d.y=d.hy; }); HZ.rollers.forEach(r=>r.dead=0);
  // switches with a timer reset; permanent ones stay on
  for(const b of HZ.buttons){ if(b.dur) delete LV.sw[b.id]; } };
const _clr=LV.hzClear; LV.hzClear=function(){ _clr(); Object.assign(HZ,{phase:[],buttons:[],timed:[],sink:[],rollers:[],updrafts:[],geysers:[],orbits:[],droppers:[],divers:[]}); LV.sw={}; };
LV.threats=()=>HZ.rollers.filter(r=>r.pos!=null).map(r=>({x:r.ax==='x'?r.pos:r.other,z:r.ax==='z'?r.pos:r.other,top:r.top}));

// slick ice: little grip (any LVX solid with .slick)
{ const _up=updatePlayer; updatePlayer=function(dt){ if(!LV.on) return _up.apply(this,arguments);
  const sl=Player.grounded&&Player.standingOn&&Player.standingOn.slick; let sa,sf; if(sl){ sa=TUNE.accel; sf=TUNE.friction; TUNE.accel=26; TUNE.friction=1.6; }
  try{ return _up.apply(this,arguments); } finally { if(sl){ TUNE.accel=sa; TUNE.friction=sf; } } }; }

// darkness: dim the scene lights and give Rumble a lantern (level def: dark:true)
LV.setDark=function(on){ if(LV.darkLight){ LV.darkLight.parent&&LV.darkLight.parent.remove(LV.darkLight); LV.darkLight=null; }
  if(LV.darkSaved){ LV.darkSaved.forEach(([l,i])=>l.intensity=i); LV.darkSaved=null; }
  if(!on) return; LV.darkSaved=[]; scene.traverse(o=>{ if(o.isLight&&!o.userData.lvxLamp){ LV.darkSaved.push([o,o.intensity]); o.intensity*=o.isAmbientLight||o.isHemisphereLight?.32:.22; } });
  const l=new THREE.PointLight(0xffe0a0,2.4,22,1.6); l.userData.lvxLamp=true; scene.add(l); LV.darkLight=l; };
// signature of the current lighting: if the engine resets lights (respawn, level start) the mood is re-applied
LV.moodSigNow=function(){ let d=LV._dl; if(!d||!d.parent){ d=null; scene.traverse(o=>{ if(!d&&o.isDirectionalLight&&!o.userData.lvxLamp) d=o; }); LV._dl=d; } return (d?d.intensity.toFixed(3)+d.color.getHexString():'')+renderer.toneMappingExposure.toFixed(3); };
// per-level mood: {top,hor,bot,sun (sky colours), fog, light (multiplier), tint (hex for the key lights), stars (0..1), exp}
LV.setMood=function(m){ const S=LV.moodSaved; if(S){ S.lights.forEach(([l,i,c])=>{ l.intensity=i; l.color.setHex(c); }); S.sky.forEach(([u,k,v])=>{ if(u[k].value.isColor) u[k].value.copy(v); else u[k].value=v; }); if(S.fog&&scene.fog) scene.fog.color.copy(S.fog); if(S.bg&&scene.background&&scene.background.isColor) scene.background.copy(S.bg); if(S.exp!=null) renderer.toneMappingExposure=S.exp; LV.moodSaved=null; }
  if(!m) return; const N={lights:[],sky:[],fog:scene.fog?scene.fog.color.clone():null,bg:scene.background&&scene.background.isColor?scene.background.clone():null,exp:renderer.toneMappingExposure}; LV.moodSaved=N;
  scene.traverse(o=>{ if(o.isLight&&!o.userData.lvxLamp){ N.lights.push([o,o.intensity,o.color.getHex()]); o.intensity*=(m.light||1); if(m.tint&&o.isDirectionalLight) o.color.lerp(new THREE.Color(m.tint),.7); if(m.amb&&(o.isHemisphereLight||o.isAmbientLight)) o.color.setHex(m.amb); } });
  const env=scene.getObjectByName('RR44_ENVIRONMENT'); env&&env.traverse(o=>{ const u=o.material&&o.material.uniforms; if(!u||!u.top||!u.hor) return;
    const set=(k,v)=>{ if(v==null||!u[k]) return; const cur=u[k].value; N.sky.push([u,k,cur&&cur.isColor?cur.clone():cur]); if(cur&&cur.isColor) cur.setHex(v); else u[k].value=v; };
    set('top',m.top); set('hor',m.hor); set('bot',m.bot); set('sunC',m.sun); set('stars',m.stars); });
  if(m.fog!=null&&scene.fog) scene.fog.color.setHex(m.fog); if(m.fog!=null&&scene.background&&scene.background.isColor) scene.background.setHex(m.fog); if(m.exp) renderer.toneMappingExposure=m.exp; };
})();
// ---------------- conveyor belts: B.belt(len,{spd, way:'with'|'against'|'left'|'right'}) = a platform that carries you ----------------
(function(){ const LV=window.LVX; let TEX=null;
  function beltTex(){ if(TEX) return TEX; const c=document.createElement('canvas'); c.width=128; c.height=256; const g=c.getContext('2d');
    /* rubber belt: dark base with grain, raised ribs (lit top edge, shadowed bottom), worn chevron, steel edge studs */
    g.fillStyle='#1d1f23'; g.fillRect(0,0,128,256);
    for(let i=0;i<900;i++){ const v=20+Math.random()*22|0; g.fillStyle='rgb('+v+','+(v+1)+','+(v+4)+')'; g.fillRect(Math.random()*128,Math.random()*256,1+Math.random()*2,1); }
    for(let y=0;y<256;y+=32){ g.fillStyle='#2c2f35'; g.fillRect(10,y+4,108,12); g.fillStyle='#41454d'; g.fillRect(10,y+4,108,2); g.fillStyle='#121316'; g.fillRect(10,y+16,108,3); }
    g.fillStyle='#0e0f11'; g.fillRect(0,0,8,256); g.fillRect(120,0,8,256);
    for(let y=8;y<256;y+=32) for(const x of [4,124]){ g.fillStyle='#8a8f98'; g.beginPath(); g.arc(x,y,2.6,0,7); g.fill(); g.fillStyle='#d8dce4'; g.fillRect(x-1,y-2,1.4,1.4); }
    const chev=(col,dy)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(30,190+dy); g.lineTo(64,140+dy); g.lineTo(98,190+dy); g.lineTo(82,190+dy); g.lineTo(64,164+dy); g.lineTo(46,190+dy); g.closePath(); g.fill(); };
    chev('#6a4a08',3); chev('#ffb020',0); g.globalAlpha=.35; g.fillStyle='#1d1f23'; for(let i=0;i<60;i++) g.fillRect(30+Math.random()*68,140+Math.random()*50,2+Math.random()*3,1); g.globalAlpha=1;
    TEX=new THREE.CanvasTexture(c); TEX.wrapS=TEX.wrapT=THREE.RepeatWrapping; TEX.anisotropy=4; return TEX; }
  LV.belts=[];
  const B0=LV.Builder; LV.Builder=function(L){ const B=B0(L);
    B.belt=(len,o)=>{ o=o||{}; const spd=o.spd||4, way=o.way||'against', d=LV.DIRS[B.c.dir]; let axis=d.ax, sign;
      if(way==='with') sign=d.s; else if(way==='against') sign=-d.s; else { const W={east:['x',1],west:['x',-1],south:['z',1],north:['z',-1]}[way]; axis=W[0]; sign=W[1]; }
      B.plat(len,Object.assign({},o,{kind:o.kind||'metal',conv:[spd*sign,axis]}));
      const r=B.last.r, top=B.last.top, t=beltTex().clone(); t.needsUpdate=true; const W=r.x1-r.x0, D=r.z1-r.z0;
      const m=new THREE.Mesh(new THREE.PlaneGeometry(W-.3,D-.3),new THREE.MeshStandardMaterial({map:t,roughness:.7,metalness:.2})); m.material.userData.rr44=true; m.userData.rr44Skinned=true;
      m.rotation.x=-Math.PI/2; m.position.set((r.x0+r.x1)/2,top+.03,(r.z0+r.z1)/2);
      // texture v runs along -z in plane space; rotate so the chevrons point along the push direction
      /* rotate the texture, not the plane (a rotated plane swaps W and D): v ends up along the push direction */ t.center.set(.5,.5);
      if(axis==='x'){ t.rotation=sign>0?-Math.PI/2:Math.PI/2; t.repeat.set(1,Math.max(1,Math.round((W-.3)/2.4))); }
      else { t.rotation=sign>0?Math.PI:0; t.repeat.set(1,Math.max(1,Math.round((D-.3)/2.4))); }
      LV.reg(m); LV.belts.push({t,spd,r,top,axis}); B.piece({t:'belt',x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,top}); return B; };
    return B; };
  const _t=LV.hzTick; LV.hzTick=function(dt){ _t(dt); for(const b of LV.belts) b.t.offset.y-=dt*b.spd/2.4; };
  const _c=LV.hzClear; LV.hzClear=function(){ _c(); LV.belts=[]; };
})();
