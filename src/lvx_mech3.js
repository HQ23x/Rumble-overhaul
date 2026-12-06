// ---------------- LVX mechanics 3: signature mechanics added in the uniqueness pass ----------------
// sweeper (a low bar spinning round a post: jump it as it comes), cannon (a barrel that fires you along an arc to the
// next platform), tide (the water rises and swallows low walkways; high ground stays dry), gate (a barrier that opens
// once the enemies guarding it are beaten).
(function(){
const LV=window.LVX, TH=LV.TH, collider=LV.collider, reg=LV.reg, child=LV.child, fbBox=LV.fbBox, per=LV.per, HZ=LV.HZ;
Object.assign(HZ,{sweepers:[],cannons:[],tides:[],gates:[]});
LV.tide={P:9,flood:3.6,lo:0,hi:0,on:false,planes:[]};
const glowMat=(c,o)=>{ const m=new THREE.MeshBasicMaterial(Object.assign({color:c},o||{})); m.userData.rr44=true; return m; };
const T=()=>LV.THEMES[LV.L.theme]||LV.THEMES.jungle;

const B0=LV.Builder; LV.Builder=function(L){ const B=B0(L);
  const mk=(len,o)=>{ o=o||{}; const gap=o.gap||0, dy=o.dy||0, w=o.w||B.c.w, off=o.off||0, top=B.c.y+dy, r=B.rect(gap,gap+len,off-w/2,off+w/2); return {gap,dy,w,off,top,r,len}; };

  // ---- sweeper: a bar of radius R spinning round a post at `a` on the current platform, .45 m off the floor.
  //      Jump it as it reaches you. Needs about R+5 m of floor before the post (bot waits R+2.4 back). o: {r, spd (rad/s), phase, look:'log'|'blade'|'beam'}
  B.sweeper=(a,o)=>{ o=o||{}; const p=B.pt(a,B.c.lat), top=B.last.top, R=o.r||Math.min(2.6,B.c.w/2+.6), spd=o.spd||1.5, ph=o.phase||0, look=o.look||'log';
    const g=new THREE.Group(); g.position.set(p.x,top,p.z);
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.26,.34,1.1,12),LV.mat(0x5a4a3a,{vertexColors:false})); post.position.y=.55; g.add(post);
    const arm=new THREE.Group(); arm.position.y=.46; g.add(arm);
    const barMat=look==='blade'?LV.mat(0xb8c0c8,{vertexColors:false,metalness:.1,roughness:.35}):look==='beam'?LV.mat(0x8a6a3a,{vertexColors:false}):LV.mat(0x7a5232,{vertexColors:false});
    const bar=new THREE.Mesh(new THREE.BoxGeometry(2*R,.34,.34),barMat); arm.add(bar);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.2,12),glowMat(0xff6a3a)); cap.position.y=.62; g.add(cap);
    reg(g); const h={x:p.x,z:p.z,top,R,spd,ph,g,arm,bar,look,ang:ph};
    HZ.sweepers.push(h); B.piece({t:'sweeper',x:p.x,z:p.z,top,R,look});
    const ax=LV.DIRS[B.c.dir].ax, pathAng=ax==='x'?0:Math.PI/2;
    // bot: wait outside the circle until the bar has just swept past the path line, then run and jump the middle
    B.hzw(B.wpAt(a-R-2.4,B.c.lat,top,{r:.5,stay:1,c:()=>{ const d=(((h.ang-pathAng)%Math.PI)+Math.PI)%Math.PI; return d>.12&&d<.5; }}));   /* go just after the bar has swept past the path */
    B.hzw(B.wpAt(a+R+1.2,B.c.lat,top,{r:.9,jat:{x:p.x,z:p.z,d:1.9}})); return B; };

  // ---- cannon: a barrel at `a`; stand in it and it fires you `dist` m along the path, landing `dy` m higher.
  //      Put the next platform so it starts about dist-1.5 m after the barrel.
  B.cannon=(a,o)=>{ o=o||{}; const p=B.pt(a,B.c.lat), top=B.last.top, dist=o.dist||12, dy=o.dy||0, D=LV.DIRS[B.c.dir];
    const tp=B.pt(a+dist,B.c.lat);
    const g=new THREE.Group(); g.position.set(p.x,top,p.z);
    const base=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.15,.4,18),LV.mat(0x4a4a52,{vertexColors:false})); base.position.y=.2; g.add(base);
    const tube=new THREE.Mesh(new THREE.CylinderGeometry(.82,.95,1.6,18,1,true),LV.mat(o.color||0x9a3a2a,{vertexColors:false,side:THREE.DoubleSide})); tube.position.y=1.1; g.add(tube);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.86,.12,8,22),LV.mat(0xd8b040,{vertexColors:false})); rim.rotation.x=Math.PI/2; rim.position.y=.8; tube.add(rim);   /* the rim rides on the tilted tube's mouth */
    const glow=new THREE.Mesh(new THREE.CircleGeometry(.75,20),glowMat(0xffb040,{transparent:true,opacity:.6})); glow.rotation.x=-Math.PI/2; glow.position.y=.42; g.add(glow);
    // tilt the tube toward the target
    const tilt=.38; if(D.ax==='x') tube.rotation.z=-D.s*tilt; else tube.rotation.x=D.s*tilt;
    reg(g);
    const H=Math.max(dy,0)+3.8, gr=TUNE.gravity||30, vy=Math.sqrt(2*gr*H), Tf=vy/gr+Math.sqrt(2*(H-dy)/gr);
    const h={x:p.x,z:p.z,top,tx:tp.x,tz:tp.z,ty:top+dy,vy,Tf,g,tube,glow,t:0,cool:0,fired:-99};
    HZ.cannons.push(h); B.piece({t:'cannon',x:p.x,z:p.z,top,dist,dy});
    /* bot: stay in the barrel until it has fired AND you have landed (the old hold was true at once, so the bot walked out before the shot) */
    B.launchw(B.wpAt(a,B.c.lat,top,{r:.6,spring:1,hold:()=>!LV.cannonFly&&Player.grounded&&LV.t-h.fired>.3&&LV.t-h.fired<6})); return B; };

  // ---- tide platform: a walkway that the rising water swallows during the flood (global level tide, see B.tideSet).
  B.tideSet=(o)=>{ Object.assign(LV.tide,o||{}); return B; };
  B.tide=(len,o)=>{ o=o||{}; const m=mk(len,o);
    const col=collider(m.r.x0,m.r.x1,m.top-TH,m.top,m.r.z0,m.r.z1);
    const g=new THREE.Group(); const fb=fbBox(m.r.x0,m.r.x1,m.top-.5,m.top,m.r.z0,m.r.z1,o.color||0x6a7a4a,o.color||0x7a8a5a); g.add(fb); g.userData.fb=fb; child(col.mesh,g);
    const h={...col,g,r:m.r,top:m.top,home:col.mesh.position.clone(),under:false}; HZ.tides.push(h);
    B.piece({t:'tide',x0:m.r.x0,x1:m.r.x1,z0:m.r.z0,z1:m.r.z1,top:m.top});
    // the water plane for this stretch (one per tide platform, merged visually)
    const wp=new THREE.Mesh(new THREE.PlaneGeometry(m.r.x1-m.r.x0+6,m.r.z1-m.r.z0+6),new THREE.MeshStandardMaterial({color:o.water||0x3a7a6a,transparent:true,opacity:.72,roughness:.15,metalness:0}));
    wp.rotation.x=-Math.PI/2; wp.position.set((m.r.x0+m.r.x1)/2,m.top-1.2,(m.r.z0+m.r.z1)/2); wp.userData.rr44Skinned=true; reg(wp);
    LV.tide.planes.push({mesh:wp,lo:m.top-1.2,hi:m.top+.35});
    // land only while the water is out with time to spare
    const jo=B.jumpOpts(m.gap,m.dy); let c=()=>LV.tideLeft()>(o.need||2.2); if(B.c._nextWait){ const a=B.c._nextWait, b=c; c=()=>a()&&b(); } B.c._nextWait=null;
    B.wp(Math.min(m.gap+1.3,m.gap+m.len/2),m.off,m.top,Object.assign(jo,{c}));
    B.walk(m.r,m.top); B.zone(m.r,m.top);
    const endWp=m.len>3.4?B.wp(m.gap+m.len-1.2,m.off,m.top):null; B.adv(m.gap+m.len); B.c.y=m.top; B.c.lat=m.off; B.last={col,r:m.r,top:m.top,len:m.len,kind:'tide',endWp}; return B; };

  // ---- gate: a barrier across the path at `a`; it drops once the last `foes` enemies placed before it are beaten.
  /* gate foes = the last n enemies in PLACEMENT order (concatenating the HZ lists by type picked e.g. a bat placed earlier over a walker) */
  B._foes=[]; ['walker','guard','bat','diver','shooter'].forEach(k=>{ const f=B[k]; if(!f) return; B[k]=function(){ const r=f.apply(B,arguments), H=HZ[k+'s']; if(H&&H.length) B._foes.push(H[H.length-1]); return r; }; });
  /* the barrier spans the whole current platform (B.c.w is only the start width: wide arena pads were left open at the sides),
     and stands 5.8 m tall so a double jump (apex ~5.2 m) can't clear it */
  B.gate=(a,o)=>{ o=o||{}; const top=B.last.top, D=LV.DIRS[B.c.dir], R0=B.last.r, GH=5.8;
    const w=(R0?(D.ax==='x'?R0.z1-R0.z0:R0.x1-R0.x0):(B.c.w||5))+.6, mid=R0?(D.ax==='x'?(R0.z0+R0.z1)/2:(R0.x0+R0.x1)/2):null;
    const p=B.pt(a,B.c.lat); if(mid!=null){ if(D.ax==='x') p.z=mid; else p.x=mid; }
    const n=o.foes||2;
    const foes=B._foes.slice(-n);
    const r=D.ax==='x'?{x0:p.x-.35,x1:p.x+.35,z0:p.z-w/2,z1:p.z+w/2}:{x0:p.x-w/2,x1:p.x+w/2,z0:p.z-.35,z1:p.z+.35};
    const col=collider(r.x0,r.x1,top,top+GH,r.z0,r.z1,'wall');
    const g=new THREE.Group(); const bars=[]; const span=D.ax==='x'?r.z1-r.z0:r.x1-r.x0, nb=Math.max(4,Math.round(span/.7));
    for(let i=0;i<nb;i++){ const t=(i+.5)/nb; const b=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,GH,8),LV.mat(0x4a3a2a,{vertexColors:false})); b.position.set(D.ax==='x'?p.x:r.x0+span*t,top+GH/2,D.ax==='x'?r.z0+span*t:p.z); g.add(b); bars.push(b); }
    const beam=new THREE.Mesh(new THREE.BoxGeometry(D.ax==='x'?.4:span+.4,.36,D.ax==='x'?span+.4:.4),LV.mat(0x6a4a2a,{vertexColors:false})); beam.position.set(p.x,top+GH-.1,p.z); g.add(beam);
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),glowMat(0xff4a3a)); lamp.position.set(p.x,top+GH+.35,p.z); g.add(lamp);
    child(col.mesh,g);
    const h={...col,g,foes,open:false,t:0,lamp,top,home:col.mesh.position.clone(),x:p.x,z:p.z}; HZ.gates.push(h); B.piece({t:'gate',x:p.x,z:p.z,top,foes:n});
    B.hzw(B.wpAt(a-1.6,B.c.lat,top,{r:.6,stay:1,hunt:()=>{ if(h.open) return null; return foes.find(f=>!f.dead&&!f._k)||null; },c:()=>h.open}));
    return B; };
  return B; };

LV.tideLeft=()=>{ const T=LV.tide, u=per(LV.t,0,T.P); const dryEnd=T.P-T.flood; return u<dryEnd-.9?dryEnd-.9-u:0; };   /* seconds of dry walkway left */
LV.tideLevel=()=>{ const T=LV.tide, u=per(LV.t,0,T.P), dryEnd=T.P-T.flood; if(u<dryEnd-.9) return 0; if(u<dryEnd) return (u-(dryEnd-.9))/.9; if(u<T.P-.9) return 1; return (T.P-u)/.9; };

// ---------------- tick ----------------
const _tick=LV.hzTick; LV.hzTick=function(dt){ _tick(dt); const t=LV.t, P=Player, p=P.pos;
  for(const s of HZ.sweepers){ s.ang=s.ph+t*s.spd; s.arm.rotation.y=-s.ang;
    if(P.dead) continue; const dx=p.x-s.x, dz=p.z-s.z, d=Math.hypot(dx,dz); if(d>s.R+.4||p.y>s.top+.66||p.y+1.5<s.top) continue;   /* bar top is .63 m up: clear it and you are safe */
    // distance from the player to the bar line (the bar passes through the post)
    const cx=Math.cos(s.ang), cz=Math.sin(s.ang), perp=Math.abs(dx*cz-dz*cx);
    if(perp<.55){ if(P.spinning&&s.look!=='blade'){ P.vel.y=Math.max(P.vel.y,6); } else P.hurt({x:-cz*Math.sign(dx*cz-dz*cx)||1,z:cx*Math.sign(dx*cz-dz*cx)}); } }
  for(const c of HZ.cannons){ c.cool=Math.max(0,c.cool-dt); c.glow.material.opacity=.45+.25*Math.sin(t*6);
    const inside=!P.dead&&P.grounded&&!LV.cannonFly&&Math.hypot(p.x-c.x,p.z-c.z)<.95&&Math.abs(p.y-c.top)<.5;
    if(inside&&c.cool<=0){ c.t+=dt; c.tube.scale.set(1+c.t*.25,1-c.t*.3,1+c.t*.25);
      /* the barrel grabs you: pull to its centre and kill the run speed, so running into it never carries you out before the shot */
      const k=Math.min(1,dt*12); p.x+=(c.x-p.x)*k; p.z+=(c.z-p.z)*k; P.vel.x*=1-k; P.vel.z*=1-k;
      if(c.t>.32){ c.t=0; c.cool=1.2; c.tube.scale.set(1,1,1); c.fired=LV.t;
        p.x=c.x; p.z=c.z; p.y=c.top+.3; const vx=(c.tx-c.x)/c.Tf, vz=(c.tz-c.z)/c.Tf; P.vel.set(vx,c.vy,vz); P.grounded=false; P.standingOn=null; Player.jumping=false;
        LV.cannonFly={vx,vz,x0:c.x,z0:c.z,t:0,max:c.Tf+.4,c}; try{ Audio2.noise?Audio2.noise(.25,.35,180):0; Particles.spawn(c.x,c.top+2,c.z,0xffc060,22,{spd:7}); LV.shakeAt(c.x,c.z,.25); }catch(_){} } }
    else if(!inside){ c.t=0; c.tube.scale.set(1,1,1); } }
  if(HZ.tides.length){ const k=LV.tideLevel(), under=k>.55;
    for(const pl of LV.tide.planes){ pl.mesh.position.y=pl.lo+(pl.hi-pl.lo)*k; }
    for(const h of HZ.tides){ if(under!==h.under){ h.under=under; if(under) LV.solidOut(h.solid); else LV.solidIn(h.solid); }
      h.mesh.position.y=h.home.y-(k*.25); h.solid.c.y=h.mesh.position.y;
      if(under&&!P.dead&&p.x>h.r.x0-.2&&p.x<h.r.x1+.2&&p.z>h.r.z0-.2&&p.z<h.r.z1+.2&&p.y<h.top+.4&&p.y>h.top-1.6){ P.vel.y=Math.min(P.vel.y,-2); } } }
  for(const g of HZ.gates){ if(!g.open&&g.foes.every(f=>f.dead||f._k)){ g.open=true; g.t=0; LV.solidOut(g.solid); try{ Audio2.chime?Audio2.chime():Audio2.bounce(); Game.toast&&Game.toast('Gate open!'); }catch(_){} }
    g.lamp.material.color.setHex(g.open?0x6aff8a:0xff4a3a);
    if(g.open&&g.t<1){ g.t=Math.min(1,g.t+dt*1.4); g.mesh.position.y=g.home.y-6.2*g.t*g.t; } }
};
// cannon flight: keep the arc exact (no air steering) until you land. The ground position is set from the flight time: the
// engine's air drag ran before its own integration, so only re-setting vel each frame landed ~1.5 m short of the target.
{ const _up=updatePlayer; updatePlayer=function(dt){ const f=LV.on&&LV.cannonFly; if(f){ Player.vel.x=f.vx; Player.vel.z=f.vz; Player.pos.x=f.x0+f.vx*f.t; Player.pos.z=f.z0+f.vz*f.t; /* engine collision runs at the true arc point (it used to lag ~1 m and could miss the landing edge) */ } const r=_up.apply(this,arguments);
  if(f){ f.t+=dt; if(Player.grounded||Player.dead||f.t>f.max){ LV.cannonFly=null; if(Player.grounded){ Player.vel.x=0; Player.vel.z=0; } /* stick the landing: no 12 m/s slide into the next barrel */ } else { Player.vel.x=f.vx; Player.vel.z=f.vz; Player.pos.x=f.x0+f.vx*f.t; Player.pos.z=f.z0+f.vz*f.t; Player.group&&Player.group.position.copy(Player.pos); } } return r; }; }
const _reset=LV.hzReset; LV.hzReset=function(){ _reset(); LV.cannonFly=null; HZ.cannons.forEach(c=>{ c.fired=-99; c.t=0; c.cool=0; }); };
const _clr=LV.hzClear; LV.hzClear=function(){ _clr(); Object.assign(HZ,{sweepers:[],cannons:[],tides:[],gates:[]}); LV.tide={P:9,flood:3.6,lo:0,hi:0,on:false,planes:[]}; LV.cannonFly=null; };
})();
