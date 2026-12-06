// ---------------- LVX mechanics: moving platforms, timed hazards, enemies ----------------
(function(){
const LV=window.LVX, TH=LV.TH, collider=LV.collider, reg=LV.reg, child=LV.child, fbBox=LV.fbBox, hsh=LV.hsh;
const HZ={strips:[],crumble:[],movers:[],lifts:[],retract:[],fire:[],spikes:[],push:[],crusher:[],guards:[],walkers:[],shooters:[],shots:[],bats:[],springs:[],bridges:[],blades:[]};
LV.HZ=HZ; LV.hzClear=()=>{ for(const k in HZ) HZ[k]=[]; };
const per=(t,ph,P)=>(((t+ph)%P)+P)%P;
/* screen shake from a hazard: only when it is near the player, fading out by 12 m (before, every crusher/dropper in the level shook the screen on every slam) */
LV.shakeAt=(x,z,a)=>{ const d=Math.hypot(Player.pos.x-x,Player.pos.z-z); if(d<12) Game.camShake(a*(1-d/12)); };
LV.per=per;
const T=()=>LV.THEMES[LV.L.theme]||LV.THEMES.jungle;
function glowMat(c){ const m=new THREE.MeshBasicMaterial({color:c}); m.userData.rr44=true; return m; }
function mechVis(r,top,glow,kind){ const g=new THREE.Group(); const t=T();
  const b=fbBox(r.x0,r.x1,top-1.1,top,r.z0,r.z1,t.mech,t.mech); g.add(b); g.userData.fb=b;
  const st=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.3,r.x1-r.x0-.5),.12,Math.max(.3,r.z1-r.z0-.5)),glowMat(glow||t.glow)); st.position.set((r.x0+r.x1)/2,top-.55,(r.z0+r.z1)/2); st.scale.set(1.02,1,1.02); g.add(st); HZ.strips.push({st,W:r.x1-r.x0,D:r.z1-r.z0});
  return g; }
// kit swap: replace a moving part's fallback with a Blender kit piece once the level art is loaded
function kitSwap(holder,name,r,top){ LV.kitSwaps.push(()=>{ const m=LV.artMesh(name); if(!m) return; const fb=holder.userData.fb; if(fb) fb.visible=false;
  const bw=name==='K_Board'?1:3, bd=name==='K_Board'?3.2:4; const W=r.x1-r.x0, D=r.z1-r.z0, rot=W<D&&name!=='K_Board';
  m.position.set((r.x0+r.x1)/2,top,(r.z0+r.z1)/2); if(rot){ m.rotation.y=Math.PI/2; m.scale.set(D/bw,1,W/bd); } else m.scale.set(W/bw,1,D/bd);
  holder.add(m); m.position.sub(holder.getWorldPosition(new THREE.Vector3())); m.position.add(holder.position).sub(holder.position); }); }
// platform-like mechanics built on top of B.plat geometry rules
const B0=LV.Builder; LV.Builder=function(L){ const B=B0(L);
  const mk=(len,o,kind)=>{ o=o||{}; const gap=o.gap||0, dy=o.dy||0, w=o.w||B.c.w, off=o.off||0, top=B.c.y+dy, r=B.rect(gap,gap+len,off-w/2,off+w/2); return {gap,dy,w,off,top,r,len}; };
  const wpLand=(m,o,extra)=>{ const jo=B.jumpOpts(m.gap,m.dy); if(B.c._nextWait&&!(extra&&extra.c)){ extra=Object.assign({},extra,{c:B.c._nextWait}); } B.c._nextWait=null; return B.wp(Math.min(m.gap+1.3,m.gap+m.len/2),m.off,m.top,Object.assign(jo,extra||{},o.wpo||{})); };
  const finish=(m,col,kind,o)=>{ B.walk(m.r,m.top); B.zone(m.r,m.top); if(m.gap>1.2&&o.apples!==false) B.arcApples(m.gap,m.dy,m.off); B.adv(m.gap+m.len); B.c.y=m.top; B.c.lat=m.off; B.last={col,r:m.r,top:m.top,len:m.len,kind}; };
  // ---- crumbling planks: fall .5 s after landing, back after 3 s
  B.crumble=(len,o)=>{ o=o||{}; const m=mk(len,o); const col=collider(m.r.x0,m.r.x1,m.top-TH,m.top,m.r.z0,m.r.z1);
    const g=new THREE.Group(); const fb=fbBox(m.r.x0,m.r.x1,m.top-.3,m.top,m.r.z0,m.r.z1,0xc8ab7a,0xd6bb88); g.add(fb); g.userData.fb=fb; child(col.mesh,g); kitSwap(g,'K_Plank',m.r,m.top);
    B.piece({t:'crumble',x0:m.r.x0,x1:m.r.x1,z0:m.r.z0,z1:m.r.z1,top:m.top});
    HZ.crumble.push({...col,home:col.mesh.position.clone(),st:0,t:0,vy:0}); wpLand(m,o,{quick:1}); finish(m,col,'crumble',o); return B; };
  // ---- moving platform along the travel axis (amp metres each way); the bot waits until it is at the near end
  B.mover=(len,o)=>{ o=o||{}; const m=mk(len,o); const amp=o.amp||2, spd=o.spd||1.1, ph=o.phase||0, ax=o.axis||LV.DIRS[B.c.dir].ax, s=LV.DIRS[B.c.dir].s;
    const col=collider(m.r.x0,m.r.x1,m.top-TH,m.top,m.r.z0,m.r.z1); const g=mechVis(m.r,m.top,o.glow); child(col.mesh,g); kitSwap(g,'K_Mech',m.r,m.top);
    const home=col.mesh.position.clone(); const h={...col,home,amp,spd,ph,ax};
    HZ.movers.push(h); B.piece({t:'mech',x0:m.r.x0,x1:m.r.x1,z0:m.r.z0,z1:m.r.z1,top:m.top,moving:1});
    const offNear=-s*amp*.6; // the near end (toward the player)
    const pos=()=>h.mesh.position[ax]-home[ax];
    const nearOk=()=>s*(pos()-offNear)<.6*amp&&s*(pos()-offNear)>-.5*amp;
    const p0=B.pt(m.gap+m.len/2,m.off);
    const pw=B.c._nextWait; B.c._nextWait=null; LV.route.push({x:ax==='x'?()=>h.mesh.position.x:p0.x,z:ax==='z'?()=>h.mesh.position.z:p0.z,y:m.top,j:1,c:pw?()=>pw()&&nearOk():nearOk,r:1.3});
    // ride until it reaches the far end, then hop off
    const farOk=()=>s*(pos())>amp*.55;
    B.walk({x0:m.r.x0-(ax==='x'?amp:0),x1:m.r.x1+(ax==='x'?amp:0),z0:m.r.z0-(ax==='z'?amp:0),z1:m.r.z1+(ax==='z'?amp:0)},m.top);
    B.zone({x0:m.r.x0-amp,x1:m.r.x1+amp,z0:m.r.z0-(ax==='z'?amp:0),z1:m.r.z1+(ax==='z'?amp:0)},m.top);
    B.adv(m.gap+m.len); B.c.y=m.top; B.c.lat=m.off; B.last={col,r:m.r,top:m.top,len:m.len,kind:'mover',far:farOk,amp}; B.c._nextWait=farOk; return B; };
  // ---- lift: rides between top and top+rise; the bot boards at the bottom and leaves at the top
  B.lift=(len,o)=>{ o=o||{}; const m=mk(len,o); const rise=o.rise||3.2, spd=o.spd||1.4, ph=o.phase||0;
    const col=collider(m.r.x0,m.r.x1,m.top-TH,m.top,m.r.z0,m.r.z1); const g=mechVis(m.r,m.top,o.glow); child(col.mesh,g); kitSwap(g,'K_Mech',m.r,m.top);
    const h={...col,base:col.mesh.position.y,y0:m.top,rise,spd,ph}; HZ.lifts.push(h); B.piece({t:'mech',x0:m.r.x0,x1:m.r.x1,z0:m.r.z0,z1:m.r.z1,top:m.top,moving:1});
    const topNow=()=>h.mesh.position.y+TH/2; const p0=B.pt(m.gap+m.len/2,m.off);
    const pw=B.c._nextWait; B.c._nextWait=null; LV.route.push({x:p0.x,z:p0.z,y:topNow,j:1,c:pw?()=>pw()&&topNow()<m.top+.5:()=>topNow()<m.top+.5,r:1.2});
    B.walk(m.r,m.top,m.top+rise); B.zone(m.r,m.top); B.adv(m.gap+m.len); B.c.y=m.top+rise; B.c.lat=m.off;
    B.last={col,r:m.r,top:m.top+rise,len:m.len,kind:'lift'}; B.c._nextWait=()=>topNow()>m.top+rise-.5; return B; };
  // ---- a ledge that slides out of the back wall (or side) on a 4 s cycle: out 2.6 s (shakes the last .5), in 1.4 s
  B.retract=(len,o)=>{ o=o||{}; const m=mk(len,o); const ph=o.phase||0, ax=LV.DIRS[B.c.dir].ax==='x'?'z':'x', s=ax==='z'?-1:(o.from==='E'?1:-1);
    const col=collider(m.r.x0,m.r.x1,m.top-TH,m.top,m.r.z0,m.r.z1); const g=mechVis(m.r,m.top,o.glow||0xffc24a); child(col.mesh,g); kitSwap(g,'K_Mech',m.r,m.top);
    const home=col.mesh.position.clone(), depth=(ax==='z'?m.r.z1-m.r.z0:m.r.x1-m.r.x0)+1.2; const h={...col,home,ph,ax,s,depth,off:0,out:true,u:0};
    HZ.retract.push(h); B.piece({t:'mech',x0:m.r.x0,x1:m.r.x1,z0:m.r.z0,z1:m.r.z1,top:m.top,slot:ax+s});
    wpLand(m,o,{c:()=>h.out&&h.u<2.6-1.1}); finish(m,col,'retract',o); return B; };
  // ---- bounce pad on the current platform: launches up to the next platform (dy up to ~7)
  B.spring=(a,o)=>{ o=o||{}; const p=B.pt(a,B.c.lat), top=B.last.top; const g=new THREE.Group(); const R=Math.max(.85,Math.min(1.4,(B.c.w||3)/2-.15)), K=R/.85; /* big pads: up to 2.8 m across */
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.75*K,R,.3,20),LV.mat(0x5a4a3a,{vertexColors:false})); base.position.set(p.x,top+.15,p.z); g.add(base);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.7*K,.7*K,.18,20),glowMat(T().glow)); cap.position.set(p.x,top+.38,p.z); g.add(cap); reg(g);
    HZ.springs.push({x:p.x,z:p.z,top,cap,R,K,pow:o.pow||19,t:0}); B.piece({t:'spring',x:p.x,z:p.z,top});
    B.launchw(B.wpAt(a,B.c.lat,top,{r:.5,spring:1})); return B; };
  // ---- fire jet on the current platform (2.8 s cycle: on 1.1 s, warning .45 s)
  B.fire=(a,o)=>{ o=o||{}; const p=B.pt(a,B.c.lat), top=B.last.top, w=B.c.w; const ph=o.phase||0;
    const vent=fbBox(p.x-.6,p.x+.6,top,top+.12,p.z-.6,p.z+.6,0x3a3a3a,0x2a2a2a); reg(vent);
    const fl=new THREE.Mesh(new THREE.ConeGeometry(.55,3.4,10,1,true),new THREE.MeshBasicMaterial({color:0xff7a20,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false})); fl.material.userData.rr44=true; fl.position.set(p.x,top+1.7,p.z); reg(fl);
    const lane=LV.DIRS[B.c.dir].ax==='x'?[B.c.z-w/2,B.c.z+w/2]:[B.c.x-w/2,B.c.x+w/2];
    const h={type:'fire',mesh:new THREE.Group(),w:1.2,dep:1.2,x:p.x,z:p.z,top,ph,fl,vent,ax:LV.DIRS[B.c.dir].ax,lane}; h.mesh.position.set(p.x,top,p.z); reg(h.mesh); HZ.fire.push(h); B.piece({t:'fire',x:p.x,z:p.z,top});
    const P=2.8; const before=B.pt(a-LV.DIRS[B.c.dir].s*0+(-1.6),B.c.lat);
    B.hzw({x:B.pt(a-1.7,B.c.lat).x,z:B.pt(a-1.7,B.c.lat).z,y:top,r:.5,c:()=>{ const u=per(LV.t,ph,P); return u>=1.1&&P-u>.8; }});
    B.hzw({x:B.pt(a+1.6,B.c.lat).x,z:B.pt(a+1.6,B.c.lat).z,y:top,r:.6}); return B; };
  // ---- spikes that pop out of the floor (3 s cycle: up 1.2 s, warning .5 s): a strip len long across the lane
  B.spikes=(a,len,o)=>{ o=o||{}; const top=B.last.top, ph=o.phase||0, w=B.c.w; const r=B.rect(a-len/2,a+len/2,B.c.lat-w/2+.2,B.c.lat+w/2-.2);
    const g=new THREE.Group(); const plate=fbBox(r.x0,r.x1,top,top+.06,r.z0,r.z1,0x4a4a4a,0x5a5a5a); g.add(plate);
    const sp=new THREE.Group(); const cone=new THREE.ConeGeometry(.16,.9,6); const sm=LV.mat(0xd8d8d8,{vertexColors:false,metalness:.6,roughness:.35});
    for(let x=r.x0+.3;x<r.x1;x+=.6) for(let z=r.z0+.3;z<r.z1;z+=.6){ const c=new THREE.Mesh(cone,sm); c.position.set(x,top+.45,z); sp.add(c); } g.add(sp); reg(g);
    const h={r,top,ph,sp,up:false}; HZ.spikes.push(h); B.piece({t:'spikes',x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,top});
    const P=3; B.hzw({x:B.pt(a-len/2-1.4,B.c.lat).x,z:B.pt(a-len/2-1.4,B.c.lat).z,y:top,r:.5,c:()=>{ const u=per(LV.t,ph,P); return u>=1.2&&P-u>.5+len/9; }});
    B.hzw({x:B.pt(a+len/2+1.2,B.c.lat).x,z:B.pt(a+len/2+1.2,B.c.lat).z,y:top,r:.6}); return B; };
  // ---- push zone (steam / wind / water) across the lane toward the open side, 3.2 s cycle: on 1.3 s, warning .7 s
  B.push=(a,o)=>{ o=o||{}; const top=B.last.top, ph=o.phase||0, w=B.c.w, ax=LV.DIRS[B.c.dir].ax; const p=B.pt(a,B.c.lat);
    const vis=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.4,4.4,14,1,true),new THREE.MeshBasicMaterial({color:o.color||0xe8f4ff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
    vis.material.userData.rr44=true; vis.position.set(p.x,top+2.2,p.z); reg(vis);
    /* side lanes are lane-locked (depth velocity is zeroed), so a push toward the camera did nothing there: head:true blows back along
       the path instead (a head wind), on any lane. gap:true = the gust sits over the gap ahead (a>0): no walk-through waypoints, the
       next platform's landing waits for the lull instead. */
    const sd=LV.DIRS[B.c.dir].s, dirv=o.head?(ax==='x'?{x:-sd,z:0}:{x:0,z:1}):ax==='x'?{x:0,z:1}:{x:(o.toward||1),z:0};
    const h={x:p.x,z:p.z,top,ph,vis,ax,dirv,force:o.force||9.5}; HZ.push.push(h); B.piece({t:'push',x:p.x,z:p.z,top,kind:o.kind||'steam'});
    const P=3.2; if(o.gap){ const pw=B.c._nextWait; B.c._nextWait=()=>{ const u=per(LV.t,ph,P); return u>=1.35&&u<2.1&&(!pw||pw()); }; return B; }
    B.hzw({x:B.pt(a-1.9,B.c.lat).x,z:B.pt(a-1.9,B.c.lat).z,y:top,r:.5,c:()=>{ const u=per(LV.t,ph,P); return u>=1.3&&P-u>1.0; }});
    B.hzw({x:B.pt(a+1.8,B.c.lat).x,z:B.pt(a+1.8,B.c.lat).z,y:top,r:.6}); return B; };
  // ---- crusher: a stone block that slams down onto the path (3.4 s cycle: down at .0–.5, rises slowly)
  B.crusher=(a,o)=>{ o=o||{}; const top=B.last.top, ph=o.phase||0, w=B.c.w; const r=B.rect(a-1.1,a+1.1,B.c.lat-w/2+.1,B.c.lat+w/2-.1);
    const g=new THREE.Group(); const blk=fbBox(r.x0,r.x1,0,2.2,r.z0,r.z1,0x6a6a72,0x8a8a92); g.add(blk); g.position.y=top; reg(g);
    const h={r,top,ph,g,hy:top+3.6,y:top+3.6}; HZ.crusher.push(h); B.piece({t:'crusher',x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,top});
    const P=3.4; B.hzw({x:B.pt(a-1.9,B.c.lat).x,z:B.pt(a-1.9,B.c.lat).z,y:top,r:.5,c:()=>{ const u=per(LV.t,ph,P); return u>.9&&u<1.5; }});
    B.hzw({x:B.pt(a+1.9,B.c.lat).x,z:B.pt(a+1.9,B.c.lat).z,y:top,r:.6}); return B; };
  // ---- swinging blade / log on a pendulum across the path (period 2.6 s)
  B.blade=(a,o)=>{ o=o||{}; const top=B.last.top, ph=o.phase||0, p=B.pt(a,B.c.lat), ax=LV.DIRS[B.c.dir].ax;
    const piv=new THREE.Group(); piv.position.set(p.x,top+6.2,p.z); const rod=new THREE.Mesh(new THREE.BoxGeometry(.12,5,.12),LV.mat(0x5a4a3a,{vertexColors:false})); rod.position.y=-2.5; piv.add(rod);
    const bl=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.6,14),LV.mat(o.color||0x7a5a3a,{vertexColors:false})); bl.rotation.z=Math.PI/2; bl.position.y=-5.3; if(ax==='x'){ bl.rotation.z=0; bl.rotation.x=Math.PI/2; } piv.add(bl); reg(piv);
    const h={p,top,ph,piv,ax,w:B.c.w}; HZ.blades.push(h); B.piece({t:'blade',x:p.x,z:p.z,top});
    const sg=Math.sign(B.pt(a+1,B.c.lat)[ax]-p[ax])||1; // travel direction along the swing axis: go just after the blade passes, following it
    /* stay: only leave the wait spot inside the window (without it the bot crept up between windows and left at a random phase -> blade hits) */ B.hzw({x:B.pt(a-4.8,B.c.lat).x,z:B.pt(a-4.8,B.c.lat).z,y:top,r:.5,stay:1,c:()=>{ const f=(LV.t+ph)*2*Math.PI/3.2, sn=Math.sin(f), cs=Math.cos(f); return sg*sn>.05&&sg*sn<.45&&sg*cs>0; /* sg*cs: moving away along the travel direction (plain cs>0 was wrong for W and N blades: it sent the bot in as the blade swung back) */ }});
    B.hzw({x:B.pt(a+4.8,B.c.lat).x,z:B.pt(a+4.8,B.c.lat).z,y:top,r:.6}); return B; };
  // ---- enemies ----
  const model=(name)=>{ try{ return window.RR51?RR51.make(name):null; }catch(_){ return null; } };
  // shield guard: shoves you along the travel axis; stomp to knock it out
  B.guard=(a,b,o)=>{ o=o||{}; const top=B.last.top, ax=LV.DIRS[B.c.dir].ax; const pa=B.pt(a,B.c.lat), pb=B.pt(b,B.c.lat);
    const g=new THREE.Group(); const md=model(o.model||'sentinel'); if(md){ md.scale.multiplyScalar(1.6); g.add(md); } else g.add(fbBox(-.4,.4,0,1.7,-.4,.4,0xd04030,0xd04030)); reg(g);
    const h={g,md,e:{moving:true,dead:false,state:'walk'},ax,a:Math.min(pa[ax],pb[ax]),b:Math.max(pa[ax],pb[ax]),other:ax==='x'?pa.z:pa.x,top,pos:(pa[ax]+pb[ax])/2,dir:1,spd:o.spd||1.6,cool:0,dead:false};
    HZ.guards.push(h); B.piece({t:'enemy',kind:'guard',x:pa.x,z:pa.z,top}); return B; };
  // walker: patrols, charges when you are close; stomp or spin to defeat (armored: spin only)
  B.walker=(a,b,o)=>{ o=o||{}; const top=B.last.top, ax=LV.DIRS[B.c.dir].ax; const pa=B.pt(a,B.c.lat), pb=B.pt(b,B.c.lat);
    const g=new THREE.Group(); const md=model(o.model||'boar'); if(md){ md.scale.multiplyScalar(o.scale||1.25); g.add(md); } else g.add(fbBox(-.5,.5,0,1,-.5,.5,0x8a5a3a,0x8a5a3a)); reg(g);
    const h={g,md,e:{moving:true,dead:false,state:'walk'},ax,a:Math.min(pa[ax],pb[ax]),b:Math.max(pa[ax],pb[ax]),other:ax==='x'?pa.z:pa.x,top,pos:(pa[ax]+pb[ax])/2,dir:1,spd:o.spd||2.2,armored:!!o.armored,dead:false,hop:o.hop||0,vy:0,y:top};
    HZ.walkers.push(h); B.piece({t:'enemy',kind:o.model||'boar',x:pa.x,z:pa.z,top}); return B; };
  // shooter: a hovering turret that fires slow orbs back along the path every 2.6 s; jump them or stomp it
  B.shooter=(a,o)=>{ o=o||{}; const top=B.last.top, p=B.pt(a,B.c.lat), ax=LV.DIRS[B.c.dir].ax, s=LV.DIRS[B.c.dir].s;
    const g=new THREE.Group(); const md=model(o.model||'drone'); if(md){ md.scale.multiplyScalar(1.3); g.add(md); } else g.add(fbBox(-.5,.5,0,.8,-.5,.5,0x5a6a7a,0x5a6a7a)); g.position.set(p.x,top+(o.h||1.2),p.z); reg(g);
    const h={g,md,e:{moving:false,dead:false,state:'idle'},x:p.x,z:p.z,y:top+(o.h||1.2),top,ax,s:-s,ph:o.phase||0,last:-9,dead:false,period:o.period||2.6};
    HZ.shooters.push(h); B.piece({t:'enemy',kind:'shooter',x:p.x,z:p.z,top}); return B; };
  // bat: swoops up and down (or along) over a gap
  B.bat=(a,dy,o)=>{ o=o||{}; const p=B.pt(a,B.c.lat); const g=new THREE.Group(); const md=model(o.model||'bat'); if(md){ md.scale.multiplyScalar(1.3); g.add(md); } else g.add(fbBox(-.5,.5,-.2,.2,-.3,.3,0x2a2f45,0x2a2f45)); reg(g);
    const h={g,md,e:{moving:true,dead:false,state:'fly'},x:p.x,y:B.c.y+dy,z:p.z,amp:o.amp||1.8,spd:o.spd||2.1,ph:o.phase||0,axis:o.axis||'y',dead:0};
    HZ.bats.push(h); B.piece({t:'enemy',kind:'bat',x:p.x,z:p.z,top:B.c.y}); if(o.wait) B.c._nextWait=()=>h.dead>0||(h.axis==='y'?h.cy>h.y+h.amp*.55:true); return B; };
  // collapsing bridge: boards that fall behind you once you step on (speed m/s after a delay)
  B.bridge=(len,o)=>{ o=o||{}; const m=mk(len,o), gaps=o.gaps||[], ax=LV.DIRS[B.c.dir].ax, s=LV.DIRS[B.c.dir].s; const boards=[];
    for(let i=0;i<len;i++){ if(gaps.includes(i)) continue; const r=B.rect(m.gap+i+.04,m.gap+i+.96,m.off-1.6,m.off+1.6);
      const col=collider(r.x0,r.x1,m.top-.3,m.top,r.z0,r.z1); const g=new THREE.Group(); const fb=fbBox(r.x0,r.x1,m.top-.22,m.top,r.z0,r.z1,0x8a5a32,0x9c6838); g.add(fb); g.userData.fb=fb; child(col.mesh,g); kitSwap(g,'K_Board',r,m.top);
      boards.push({i,col,g,home:col.mesh.position.clone(),st:0,t:0,vy:0}); }
    const startA=B.pt(m.gap,m.off)[ax]; const br={boards,ax,s,startA,front:null,armed:false,t:0,speed:o.speed||6.2,delay:o.delay||.7,top:m.top,r:m.r};
    HZ.bridges.push(br); B.piece({t:'bridge',x0:m.r.x0,x1:m.r.x1,z0:m.r.z0,z1:m.r.z1,top:m.top,gaps});
    B.walk(m.r,m.top); B.zone(m.r,m.top,{bridge:1});
    // waypoints: jump each gap
    let i=0; while(i<len){ if(gaps.includes(i)){ let j=i; while(gaps.includes(j)) j++; B.wp(m.gap+i-.6,m.off,m.top); B.wp(m.gap+j+.7,m.off,m.top,{j:1}); i=j; } else i++; }
    B.wp(m.gap+len-1,m.off,m.top); B.adv(m.gap+len); B.c.y=m.top; B.c.lat=m.off; B.last={r:m.r,top:m.top,len,kind:'bridge'}; return B; };
  return B; };

// ---------------- tick ----------------
function aabbHit(cx,cy0,cy1,cz,hw,hd){ const p=Player.pos; return Math.abs(p.x-cx)<hw+.4&&Math.abs(p.z-cz)<hd+.4&&p.y<cy1&&p.y+1.6>cy0; }
function stompOrHurt(P,ex,ey,ez,top,onKill,armored){ const p=P.pos;
  if(P.vel.y<0&&p.y>top-.2){ if(armored){ P.vel.y=9; P.grounded=false; /* armored: bounce off over the shell along the lane, never stay on top */ const ax=armored==='z'?'z':'x', d=p[ax]-(ax==='x'?ex:ez), sg=Math.abs(P.vel[ax])>1?Math.sign(P.vel[ax]):(Math.sign(d)||1); P.vel[ax]=sg*6.5; return false; } onKill(); P.vel.y=11.5; P.grounded=false; try{ Audio2.bounce(); Particles.spawn(ex,ey,ez,0xffe080,14,{spd:5}); Game.camShake(.15); }catch(_){} return true; }
  if(P.spinning){ onKill(); try{ Particles.spawn(ex,ey,ez,0xffe080,14,{spd:6}); Audio2.noise(.15,.3,600); }catch(_){} return true; }
  P.hurt({x:Math.sign(p.x-ex)||1,z:Math.sign(p.z-ez)||0}); return false; }
LV.hzTick=function(dt){ LV.t+=dt; const t=LV.t, P=Player, p=P.pos;
  for(const c of HZ.crumble){ if(c.st===0&&P.grounded&&P.standingOn===c.solid){ c.st=1; c.t=0; }
    if(c.st===1){ c.t+=dt; c.mesh.position.x=c.home.x+Math.sin(c.t*80)*.07; if(c.t>.5){ c.st=2; c.t=0; c.vy=0; LV.solidOut(c.solid); try{ Audio2.noise(.2,.2,500); }catch(_){} } }
    if(c.st===2){ c.t+=dt; c.vy-=30*dt; c.mesh.position.y+=c.vy*dt; if(c.t>3){ c.st=0; c.mesh.position.copy(c.home); LV.solidIn(c.solid); } } }
  for(const m of HZ.movers){ const n=m.home[m.ax]+Math.sin(t*m.spd+m.ph)*m.amp, d=n-m.mesh.position[m.ax]; m.mesh.position[m.ax]=n; m.solid.c[m.ax]=n; if(P.standingOn===m.solid) p[m.ax]+=d; }
  for(const l of HZ.lifts){ const ny=l.base+l.rise*(.5-.5*Math.cos(t*l.spd+l.ph)), dy=ny-l.mesh.position.y; l.mesh.position.y=ny; l.solid.c.y=ny; if(P.standingOn===l.solid) p.y+=dy; }
  for(const r of HZ.retract){ const u=per(t,r.ph,4), want=u<2.6?0:r.s*r.depth, sp=u<2.6?10:16, prev=r.off; r.off+=Math.max(-sp*dt,Math.min(sp*dt,want-r.off)); const d=r.off-prev;
    r.mesh.position[r.ax]=r.home[r.ax]+r.off; r.solid.c[r.ax]=r.home[r.ax]+r.off; const o2=r.ax==='z'?'x':'z'; r.mesh.position[o2]=r.home[o2]+((u>2.1&&u<2.6)?Math.sin(t*70)*.06:0);
    if(P.standingOn===r.solid&&d) p[r.ax]+=d; r.out=Math.abs(r.off)<.3; r.u=u; }
  for(const s of HZ.springs){ s.t=Math.max(0,s.t-dt); s.cap.position.y=s.top+.38-(s.t>0?.15:0);
    if(P.grounded&&Math.hypot(p.x-s.x,p.z-s.z)<(s.R||.85)+.15&&Math.abs(p.y-s.top)<.3){ P.vel.y=s.pow; P.grounded=false; s.t=.25; try{ Audio2.bounce(); }catch(_){} } }
  for(const f of HZ.fire){ const u=per(t,f.ph,2.8), on=u<1.1, warn=u>2.8-.45; f.on=on;
    if(!f.art&&window.skinFire&&window.FIRE&&FIRE.ready){ try{ skinFire(f); f.art=!!f.rrFire; if(f.art){ f.vent.visible=false; f.fl.visible=false; } }catch(_){ f.art=false; } }
    if(f.art){ f.flame.visible=on; f.mixer&&f.mixer.update(dt); f.pmixer&&f.pmixer.update(dt); if(f.p0==null) f.p0=f.pilot.scale.x; f.pilot.scale.setScalar(f.p0*(warn?2.2:1)); f.light.intensity=on?3.2:warn?1.2:.4; }
    else { f.fl.visible=on||warn; f.fl.scale.y=on?1:.12; f.fl.position.y=f.top+(on?1.7:.2); }
    if(on&&!P.dead&&aabbHit(f.x,f.top,f.top+3.4,f.z,.5,.5)){ P.hurt({x:f.ax==='x'?(Math.sign(p.x-f.x)||-1):0,z:f.ax==='z'?(Math.sign(p.z-f.z)||1):0}); } }
  for(const s of HZ.spikes){ const u=per(t,s.ph,3), up=u<1.2, warn=u>2.5; s.sp.position.y=up?0:warn?-.55+Math.sin(t*50)*.04:-.85; s.sp.visible=up||warn;
    if(up&&!P.dead&&p.x>s.r.x0-.3&&p.x<s.r.x1+.3&&p.z>s.r.z0-.3&&p.z<s.r.z1+.3&&p.y<s.top+.8&&p.y>s.top-.5){ P.hurt({x:0,z:0}); P.vel.y=8; P.grounded=false; } }
  for(const h of HZ.push){ const u=per(t,h.ph,3.2), on=u<1.3, warn=u>2.5; h.vis.material.opacity=on?.42:warn?.12:0; h.vis.rotation.y+=dt*3;
    if(on&&!P.dead&&Math.abs(p.x-h.x)<1.3&&Math.abs(p.z-h.z)<1.3&&p.y<h.top+4.4&&p.y>h.top-1){ if(h.dirv.z) P.vel.z=Math.max(P.vel.z,h.force); else P.vel.x=h.dirv.x*Math.max(Math.abs(P.vel.x),h.force); if(P.vel.y>2) P.vel.y=2; } }
  for(const c of HZ.crusher){ const u=per(t,c.ph,3.4); let y; if(u<.35) y=c.hy-(c.hy-c.top)*(u/.35)**2; else if(u<.9) y=c.top; else y=c.top+(c.hy-c.top)*Math.min(1,(u-.9)/2.0);
    if(u>=.35&&c.y>c.top+.2){ try{ LV.shakeAt((c.r.x0+c.r.x1)/2,(c.r.z0+c.r.z1)/2,.12); Audio2.noise(.2,.3,200); }catch(_){} } c.y=y; c.g.position.y=y;
    if(!P.dead&&p.x>c.r.x0-.35&&p.x<c.r.x1+.35&&p.z>c.r.z0-.35&&p.z<c.r.z1+.35&&p.y+1.6>y&&p.y<y+2.2&&u<.9){ P.hurt({x:0,z:0}); const cx=(c.r.x0+c.r.x1)/2; p.x+=(p.x<cx?-1:1)*.1; } }
  for(const b of HZ.blades){ const ang=Math.sin((t+b.ph)*2*Math.PI/3.2)*1.1; if(b.ax==='x') b.piv.rotation.z=ang; else b.piv.rotation.x=ang;
    const bx=b.p.x+(b.ax==='x'?Math.sin(ang)*5.3:0), bz=b.p.z+(b.ax==='z'?Math.sin(ang)*5.3:0), by=b.top+6.2-Math.cos(ang)*5.3;
    if(!P.dead&&Math.abs(p.x-bx)<(b.ax==='x'?.9:1.2)&&Math.abs(p.z-bz)<(b.ax==='z'?.9:1.2)&&Math.abs(p.y+.8-by)<1.1) P.hurt({x:b.ax==='x'?Math.sign(Math.cos(ang)):0,z:0}); }
  for(const g of HZ.guards){ if(g.dead){ g.g.visible=false; continue; } g.cool=Math.max(0,g.cool-dt); g.pos+=g.dir*g.spd*dt; if(g.pos>g.b){ g.pos=g.b; g.dir=-1; } if(g.pos<g.a){ g.pos=g.a; g.dir=1; }
    const gx=g.ax==='x'?g.pos:g.other, gz=g.ax==='z'?g.pos:g.other; g.g.position.set(gx,g.top,gz); g.g.rotation.y=g.ax==='x'?(g.dir>0?Math.PI/2:-Math.PI/2):(g.dir>0?0:Math.PI); g.g.visible=true;
    if(g.md&&g.md.userData.extra){ try{ g.md.userData.extra(g.e,dt,t); }catch(_){} }
    if(P.dead) continue; const dx=p.x-gx, dz=p.z-gz;
    if(Math.abs(dx)<1&&Math.abs(dz)<1&&p.y<g.top+2&&p.y+1.6>g.top){ if(P.vel.y<0&&p.y>g.top+1.25){ g.dead=true; P.vel.y=11.5; P.grounded=false; try{ Audio2.bounce(); Particles.spawn(gx,g.top+1.4,gz,0xffe080,14,{spd:5}); }catch(_){} }
      else if(g.cool<=0){ g.cool=.45; const s=g.ax==='x'?(Math.sign(dx)||g.dir):(Math.sign(dz)||g.dir); if(g.ax==='x') P.vel.x=s*15; else P.vel.z=s*15; P.vel.y=Math.max(P.vel.y,5.5); P.grounded=false; try{ Audio2.noise(.12,.25,900); Game.camShake(.2); }catch(_){} } } }
  for(const w of HZ.walkers){ if(w.dead){ w.g.visible=false; continue; } w.g.visible=true;
    const wx0=w.ax==='x'?w.pos:w.other, wz0=w.ax==='z'?w.pos:w.other, pd=(w.ax==='x'?p.x:p.z)-w.pos, near=Math.abs(pd)<6&&Math.abs((w.ax==='x'?p.z:p.x)-w.other)<2.5&&Math.abs(p.y-w.top)<2;
    const sp=near?w.spd*1.9:w.spd; if(near) w.dir=Math.sign(pd)||w.dir; w.pos+=w.dir*sp*dt; if(w.pos>w.b){ w.pos=w.b; w.dir=-1; } if(w.pos<w.a){ w.pos=w.a; w.dir=1; }
    if(w.hop){ w.vy-=30*dt; w.y+=w.vy*dt; if(w.y<=w.top){ w.y=w.top; w.vy=w.hop; } } else w.y=w.top;
    const wx=w.ax==='x'?w.pos:w.other, wz=w.ax==='z'?w.pos:w.other; w.g.position.set(wx,w.y,wz); w.g.rotation.y=w.ax==='x'?(w.dir>0?Math.PI/2:-Math.PI/2):(w.dir>0?0:Math.PI); w.e.state=near?'charge':'walk';
    if(w.md&&w.md.userData.extra){ try{ w.md.userData.extra(w.e,dt,t); }catch(_){} }
    if(!P.dead&&Math.abs(p.x-wx)<1.05&&Math.abs(p.z-wz)<1.05&&p.y<w.y+1.3&&p.y+1.6>w.y) stompOrHurt(P,wx,w.y+.8,wz,w.y+.7,()=>{ w.dead=true; },w.armored&&w.ax); }
  for(const s of HZ.shooters){ if(s.dead){ s.g.visible=false; continue; } s.g.visible=true; s.g.position.y=s.y+Math.sin(t*2)*.2; if(s.md&&s.md.userData.extra){ try{ s.md.userData.extra(s.e,dt,t); }catch(_){} }
    const dist=Math.hypot(p.x-s.x,p.z-s.z); s.g.rotation.y=Math.atan2(p.x-s.x,p.z-s.z);
    if(dist<16&&t-s.last>s.period){ s.last=t; const o=new THREE.Mesh((LV.OBS&&LV.OBS.geo&&LV.OBS.geo('O_Bolt'))||new THREE.SphereGeometry(.32,10,8),new THREE.MeshBasicMaterial({color:0xff6a3a})); o.userData.spin=1; o.material.userData.rr44=true; o.position.set(s.x,s.top+.8,s.z); reg(o);
      HZ.shots.push({m:o,vx:s.ax==='x'?s.s*5.5:0,vz:s.ax==='z'?s.s*5.5:0,life:5}); }
    if(!P.dead&&Math.abs(p.x-s.x)<1.1&&Math.abs(p.z-s.z)<1.1&&Math.abs(p.y+.8-s.g.position.y)<1.2) stompOrHurt(P,s.x,s.g.position.y,s.z,s.g.position.y-.3,()=>{ s.dead=true; }); }
  for(let i=HZ.shots.length-1;i>=0;i--){ const o=HZ.shots[i]; o.life-=dt; o.m.position.x+=o.vx*dt; o.m.position.z+=o.vz*dt;
    const hit=!P.dead&&o.m.position.distanceTo(new THREE.Vector3(p.x,p.y+.8,p.z))<.9;
    if(hit){ if(P.spinning){ o.life=0; } else { P.hurt({x:Math.sign(o.vx)||0,z:Math.sign(o.vz)||0}); o.life=0; } }
    if(o.life<=0){ o.m.parent&&o.m.parent.remove(o.m); HZ.shots.splice(i,1); } }
  for(const b of HZ.bats){ if(b.dead>0){ b.dead-=dt; b.g.visible=false; if(b.dead>0) continue; } b.g.visible=true;
    const s=Math.sin(t*b.spd+b.ph), bx=b.axis==='x'?b.x+s*b.amp:b.x, by=b.axis==='y'?b.y+s*b.amp:b.y, bz=b.axis==='z'?b.z+s*b.amp:b.z; b.g.position.set(bx,by,bz); b.cy=by; b.cx=bx; b.cz=bz;
    if(b.md&&b.md.userData.extra){ try{ b.md.userData.extra(b.e,dt,t); }catch(_){} }
    if(!P.dead&&Math.abs(p.x-bx)<1&&Math.abs(p.z-bz)<1.2&&Math.abs(p.y+.8-by)<1.1) stompOrHurt(P,bx,by,bz,by-.1,()=>{ b.dead=3; }); }
  for(const br of HZ.bridges){ const pa=br.ax==='x'?p.x:p.z, onB=p.y>br.top-.6&&p.x>br.r.x0-.5&&p.x<br.r.x1+.5&&p.z>br.r.z0-.5&&p.z<br.r.z1+.5;
    if(!br.armed&&onB&&P.grounded){ br.armed=true; br.t=0; br.front=br.startA-br.s*.5; try{ Game.camShake(.25); }catch(_){} }
    if(br.armed){ br.t+=dt; if(br.t>br.delay) br.front+=br.s*br.speed*dt;
      for(const b of br.boards){ const ba=b.home[br.ax]; const ahead=br.s*(br.front-ba);
        if(b.st===0&&ahead>-1.4){ b.st=1; b.t=0; }
        if(b.st===1){ b.t+=dt; b.col.mesh.position.y=b.home.y+Math.sin(b.t*60)*.03; if(ahead>.5){ b.st=2; b.vy=0; LV.solidOut(b.col.solid); } }
        if(b.st===2){ b.vy-=30*dt; b.col.mesh.position.y+=b.vy*dt; b.col.mesh.rotation.z+=dt*2*(b.i%2?1:-1); if(b.col.mesh.position.y<b.home.y-14){ b.st=3; b.col.mesh.visible=false; } } } } }
};
LV.hzReset=function(){ HZ.crumble.forEach(c=>{ c.st=0; c.t=0; c.vy=0; c.mesh.position.copy(c.home); LV.solidIn(c.solid); });
  HZ.guards.forEach(g=>{ g.dead=false; g.pos=(g.a+g.b)/2; g.dir=1; g.cool=0; }); HZ.walkers.forEach(w=>{ w.dead=false; w.pos=(w.a+w.b)/2; }); HZ.shooters.forEach(s=>s.dead=false); HZ.bats.forEach(b=>b.dead=0);
  HZ.shots.forEach(o=>o.m.parent&&o.m.parent.remove(o.m)); HZ.shots.length=0;
  HZ.bridges.forEach(br=>{ br.armed=false; br.front=null; br.boards.forEach(b=>{ b.st=0; b.t=0; b.vy=0; b.col.mesh.visible=true; b.col.mesh.position.copy(b.home); b.col.mesh.rotation.set(0,0,0); LV.solidIn(b.col.solid); }); }); };
})();
