/* =====================================================================
   LVX — the overhaul level engine (one engine for every hand-built level).
   A level is authored as a sequence of steps with a cursor (B.plat, B.crumble, B.turn, B.fire …). Every step
   creates colliders, records an art manifest piece (for the Blender level art), a camera zone and a bot waypoint
   (with a wait-condition for timed hazards), so every level can be played through automatically.
   Camera: always looking north (-z): paths run east/west (side view) or north (behind view). The stick never remaps.
   Coordinates: x east, y up, z south.  Dev: LVX.route (bot waypoints), LVX.manifest() (art export), LVX.bot.
   ===================================================================== */
(function(){
const LV={ on:false, defs:{}, key:null, L:null, t:0, route:[], zones:[], pieces:[], walk:[], meshes:[], solids:new Set(), fallback:[], told:{}, lastY:0, dying:false };
window.LVX=LV;
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const hsh=(x,y,z)=>{ const h=Math.sin(x*127.1+y*311.7+(z||0)*74.7)*43758.5453; return h-Math.floor(h); };
function vn(x,y,z){ const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z), s=t=>t*t*(3-2*t), u=s(x-xi),v=s(y-yi),w=s(z-zi), L=(a,b,t)=>a+(b-a)*t, c=(i,j,k)=>hsh(xi+i,yi+j,zi+k);
  return L(L(L(c(0,0,0),c(1,0,0),u),L(c(0,1,0),c(1,1,0),u),v),L(L(c(0,0,1),c(1,0,1),u),L(c(0,1,1),c(1,1,1),u),v),w); }
LV.vn=vn; LV.hsh=hsh;
const TH=1.0;     // collider thickness of a platform

// ---------------- themes (procedural fallback colours; the Blender art replaces these) ----------------
const THEMES={
  jungle:{rock:0x9a8a72,cap:0x5f9a2e,deck:0x8a5a32,mech:0xa39d8a,glow:0x5ae8ff,fog:0xbfe3d0},
  temple:{rock:0xb59c78,cap:0x8aa04a,deck:0xa08a68,mech:0xc9b48a,glow:0xffc24a,fog:0xe8d7b0},
  factory:{rock:0x5a6470,cap:0x7c8790,deck:0x4a5560,mech:0xd0a030,glow:0xff8a30,fog:0xa8a8b0},
  sky:{rock:0xd8c8a8,cap:0x7cc04a,deck:0x9a6a3a,mech:0xe8e0d0,glow:0x8ad8ff,fog:0xd8ecff},
  core:{rock:0x3a3440,cap:0x6a5a70,deck:0x50505a,mech:0x8a8090,glow:0xff5030,fog:0x402830},
  crystal:{rock:0x4a4f7a,cap:0x7a86c8,deck:0x6ab8d8,mech:0x9aa8e8,glow:0xa0f0ff,fog:0x303860},
  frost:{rock:0x8aa0b8,cap:0xf0f6ff,deck:0xbfe8ff,mech:0xc8d8e8,glow:0x9ae8ff,fog:0xdce8f4},
  marsh:{rock:0x5a5a3e,cap:0x5e7a2a,deck:0x5a3e24,mech:0x7a7a5a,glow:0xc8ff60,fog:0x8a9a70},
  clock:{rock:0x8a6a4a,cap:0xb07a40,deck:0xc8a050,mech:0xb8946a,glow:0xffd070,fog:0xc8a888},
  citadel:{rock:0x4a4048,cap:0x6e5a5a,deck:0x3a3a40,mech:0x6a6070,glow:0xff4060,fog:0x302830},
};
LV.THEMES=THEMES;
const MATS={};
function mat(c,o){ const k=c+'|'+JSON.stringify(o||{}); if(MATS[k]) return MATS[k]; const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.88,metalness:0,vertexColors:true},o||{})); m.userData.rr44=true; return MATS[k]=m; }
const INV=new THREE.MeshBasicMaterial({visible:false});
function reg(me){ me.userData.lvx=true; me.userData.rr44=true; me.userData.rr44Skinned=true; World.root.add(me); LV.meshes.push(me); return me; }
function shadeBox(x0,x1,y0,y1,z0,z1,col,cap){ // chamfer-free box with a vertical gradient + cap colour on top (procedural fallback)
  const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0,1,1,1); g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  const P=g.attributes.position, N=g.attributes.normal, n=P.count, a=new Float32Array(n*3), cc=new THREE.Color(col), ct=new THREE.Color(cap==null?col:cap);
  for(let i=0;i<n;i++){ const up=N.getY(i)>.5, y=P.getY(i), k=up?1:(.55+.45*Math.max(0,Math.min(1,(y-y0)/Math.max(.5,y1-y0)))); const c=up?ct:cc; a[i*3]=c.r*k; a[i*3+1]=c.g*k; a[i*3+2]=c.b*k; }
  g.setAttribute('color',new THREE.BufferAttribute(a,3)); return g; }
function fbBox(x0,x1,y0,y1,z0,z1,col,cap,o){ const me=new THREE.Mesh(shadeBox(x0,x1,y0,y1,z0,z1,col,cap),mat(0xffffff,o)); me.castShadow=true; me.receiveShadow=true; return me; }

// ---------------- colliders ----------------
function collider(x0,x1,y0,y1,z0,z1,kind){ const me=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),INV); me.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); reg(me);
  const s=World.addSolid(me,me.position,{x:(x1-x0)/2,y:(y1-y0)/2,z:(z1-z0)/2},kind||'plat',{}); s.gb=true; s.lvx=true; LV.solids.add(s); return {mesh:me,solid:s}; }
function child(parent,vis){ vis.position.sub(parent.position); parent.add(vis); return vis; }
function solidOut(s){ const i=World.solids.indexOf(s); if(i>=0) World.solids.splice(i,1); if(Player.standingOn===s){ Player.standingOn=null; Player.grounded=false; } }
function solidIn(s){ if(World.solids.indexOf(s)<0) World.solids.push(s); }
LV.collider=collider; LV.reg=reg; LV.child=child; LV.fbBox=fbBox; LV.mat=mat;

// ---------------- per-level Blender art (assets/levels/lv_<key>.glb) ----------------
const ART={cache:{},want:null};
LV.ART=ART;
function artLoad(key,cb){ if(ART.cache[key]!==undefined){ cb(ART.cache[key]); return; } if(!THREE.GLTFLoader){ cb(null); return; }
  new THREE.GLTFLoader().load('assets/levels/lv_'+key+'.glb',g=>{ g.scene.traverse(o=>{ if(o.isMesh&&o.material&&o.material.name==='Glow'){ /* glTF cannot say 'emission = vertex colour': draw glow pieces unlit */ o.material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,name:'Glow'}); o.material.userData.rr44=true; return; } if(o.isMesh){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ m.userData.rr44=true; m.metalness=Math.min(m.metalness||0,.3); if(m.map) m.map.anisotropy=4; }); } }); ART.cache[key]=g.scene; cb(g.scene); },undefined,()=>{ ART.cache[key]=null; cb(null); }); }
function artMesh(name){ const sc=ART.cur; const o=sc&&sc.getObjectByName(name); if(!o) return null; const m=o.isMesh?o:o.children.find(c=>c.isMesh); if(!m) return null;
  const c=new THREE.Mesh(m.geometry,m.material); c.castShadow=true; c.receiveShadow=true; c.userData.rr44=true; c.userData.rr44Skinned=true; return c; }
function artApply(sc){ if(!sc||!LV.on) return; ART.cur=sc; LV.fallback.forEach(m=>m.visible=false);
  const g=new THREE.Group(); ['LV_Back','LV_Rocks','LV_Kit','LV_Glow','LV_Foam'].forEach(n=>{ const o=sc.getObjectByName(n); if(o) g.add(o.clone()); });
  g.traverse(o=>{ o.userData.lvx=true; o.userData.rr44=true; o.userData.rr44Skinned=true; if(o.isMesh){ o.receiveShadow=true; o.castShadow=!/Back|Glow|Foam/.test(o.name+(o.parent&&o.parent.name)); } });
  g.traverse(o=>{ if(o.isMesh&&/LV_Rocks|LV_Kit/.test(o.name+(o.parent&&o.parent.name))) detailMat(o.material,/LV_Rocks/.test(o.name+(o.parent&&o.parent.name))?'rock':'kit'); if(o.isMesh&&/LV_Floor/.test(o.name+(o.parent&&o.parent.name))) floorMat(o); });
  splitArt(g,64);
  reg(g); LV.artOn=true;
  // swap the moving parts' fallback visuals for the kit pieces
  LV.kitSwaps.forEach(f=>{ try{ f(); }catch(e){ console.warn('[LVX] kit',e); } }); }
LV.artMesh=artMesh; LV.artApply=artApply; LV.artLoad=artLoad;
/* split the level art into 64 m sections (by triangle centre) so three can skip whatever is off screen, in the shadow pass too, and
   hz culls sections past the fog. One 160 m mesh used to be drawn whole every frame wherever the camera looked. Looks identical. */
function splitGeo(g,cell){ const ix=g.index, P=g.attributes.position, n=ix?ix.count/3:P.count/3, B={};
  for(let t=0;t<n;t++){ let x=0,z=0; for(let k=0;k<3;k++){ const v=ix?ix.getX(t*3+k):t*3+k; x+=P.getX(v); z+=P.getZ(v); } const key=Math.floor(x/3/cell)+','+Math.floor(z/3/cell); (B[key]=B[key]||[]).push(t); }
  const keys=Object.keys(B); if(keys.length<2) return null;
  return keys.map(key=>{ const tris=B[key], map=new Map(), idx=[]; for(const t of tris) for(let k=0;k<3;k++){ const v=ix?ix.getX(t*3+k):t*3+k; let m=map.get(v); if(m===undefined){ m=map.size; map.set(v,m); } idx.push(m); }
    const ng=new THREE.BufferGeometry(); for(const name in g.attributes){ const a=g.attributes[name], arr=new a.array.constructor(map.size*a.itemSize); map.forEach((m,v)=>{ for(let i=0;i<a.itemSize;i++) arr[m*a.itemSize+i]=a.array[v*a.itemSize+i]; }); ng.setAttribute(name,new THREE.BufferAttribute(arr,a.itemSize,a.normalized)); }
    ng.setIndex(map.size>65535?new THREE.Uint32BufferAttribute(idx,1):new THREE.Uint16BufferAttribute(idx,1)); ng.computeBoundingSphere(); ng.computeBoundingBox(); return ng; }); }
function splitArt(root,cell){ const list=[]; root.traverse(o=>{ if(o.isMesh&&!o.isSkinnedMesh&&!/Floor/.test(o.name)&&o.geometry&&o.geometry.attributes.position&&!o.geometry.attributes.position.isInterleavedBufferAttribute&&o.geometry.attributes.position.count>3000) list.push(o); });
  LV.artCells=[]; for(const o of list){ let parts; try{ parts=splitGeo(o.geometry,cell); }catch(e){ console.warn('[LVX] split',e); continue; } if(!parts) continue;
    const grp=new THREE.Group(); grp.name=o.name; grp.position.copy(o.position); grp.quaternion.copy(o.quaternion); grp.scale.copy(o.scale); Object.assign(grp.userData,o.userData);
    parts.forEach((ng,i)=>{ const m=new THREE.Mesh(ng,o.material); m.name=o.name+'_s'+i; m.castShadow=o.castShadow; m.receiveShadow=o.receiveShadow; Object.assign(m.userData,o.userData); if(o.onBeforeRender) m.onBeforeRender=o.onBeforeRender; grp.add(m); LV.artCells.push(m); });
    while(o.children.length) grp.add(o.children[0]); o.parent.add(grp); o.parent.remove(o); } }
LV.splitArt=splitArt;
/* living floor: water ripples + sparkle, lava pulses (world-space scrolling noise, time from onBeforeRender) */
function floorMat(o){ const m0=Array.isArray(o.material)?o.material[0]:o.material; if(!m0) return; const m=m0.clone(); o.material=m;
  const lava=m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>.05; const uT={value:0};
  o.onBeforeRender=()=>{ uT.value=performance.now()/1000; };
  m.onBeforeCompile=sh=>{ sh.uniforms.lvT=uT;
    sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vFlP;`).replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
vFlP=(modelMatrix*vec4(transformed,1.0)).xyz;`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vFlP; uniform float lvT;
float flH(vec2 p){ p=mod(p,289.0); return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float flV(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(flH(i),flH(i+vec2(1.0,0.0)),f.x),mix(flH(i+vec2(0.0,1.0)),flH(i+vec2(1.0,1.0)),f.x),f.y); }
float flN(vec2 p){ return flV(p+vec2(lvT*.35,lvT*.21))*.5+flV(p*2.3-vec2(lvT*.27,-lvT*.33))*.35+flV(p*5.1+vec2(-lvT*.6,lvT*.4))*.15; }`)
      .replace('#include <map_fragment>',`#include <map_fragment>
float flv=flN(vFlP.xz*`+(lava?'.22':'.35')+`); float flr=smoothstep(.42,.5,flv)-smoothstep(.5,.58,flv);`+(lava?`
diffuseColor.rgb*=.75+.5*flv;`:`
diffuseColor.rgb*=.82+.3*flv; diffuseColor.rgb+=vec3(.55,.65,.7)*flr*.35+vec3(1.0)*smoothstep(.78,.86,flv)*.25;`))
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>`+(lava?`
totalEmissiveRadiance*=.55+1.1*smoothstep(.3,.75,flv)+.6*flr;`:''));
  }; m.needsUpdate=true; }
/* close-up grain for the baked level art: two octaves of triplanar value noise in world space (the bake is ~16 px/m) */
function detailMat(m,kind){ const tier=(typeof GFX!=='undefined'&&GFX.tier)||'high', bump=tier!=='low'&&!/nobump/.test(location.search), fine=tier==='high'||tier==='ultra';
  (Array.isArray(m)?m:[m]).forEach(mm=>{ if(!mm||mm.userData.lvDetail) return; mm.userData.lvDetail=true;
  /* high-end surface detail with no extra textures: triplanar value noise (3 octaves) for albedo grain + a macro tint,
     ridged cracks on rock, and a bump normal from the noise gradient (finite differences, view-space). Phones on "low" skip the bump. */
  mm.onBeforeCompile=sh=>{
    sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vLvP; varying vec3 vLvN;`)
      .replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
vLvP=(modelMatrix*vec4(transformed,1.0)).xyz; vLvN=normalize(mat3(modelMatrix)*objectNormal);`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vLvP; varying vec3 vLvN;
float lvH(vec2 p){ p=mod(p,289.0); return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float lvV(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(lvH(i),lvH(i+vec2(1.0,0.0)),f.x),mix(lvH(i+vec2(0.0,1.0)),lvH(i+vec2(1.0,1.0)),f.x),f.y); }
float lvT(vec3 p,vec3 w){ return lvV(p.yz)*w.x+lvV(p.xz)*w.y+lvV(p.xy)*w.z; }
float lvB(vec3 p,vec3 w){ float h=lvT(p*8.3,w)*.6+lvT(p*23.0,w)*.4;${kind==='rock'?' h-=.9*pow(1.0-abs(2.0*lvT(p*1.7,w)-1.0),6.0);':''} return h; }`)
      .replace('#include <map_fragment>',`#include <map_fragment>
{ vec3 w=abs(vLvN); w=w*w*w; w/=(w.x+w.y+w.z+1e-4);
  float d=lvT(vLvP*2.7,w)*.5+lvT(vLvP*8.3,w)*.3${fine?'+lvT(vLvP*23.0,w)*.2':'+.1'};
  float mac=lvT(vLvP*.21,w);
  diffuseColor.rgb*=(.82+.36*d)*(.9+.2*mac);${kind==='rock'?`
  float cr=pow(1.0-abs(2.0*lvT(vLvP*1.7,w)-1.0),6.0); diffuseColor.rgb*=1.0-.38*cr;`:''} }`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
${bump?`{ vec3 w=abs(vLvN); w=w*w*w; w/=(w.x+w.y+w.z+1e-4); float e=.035;
  float h0=lvB(vLvP,w); vec3 g=vec3(lvB(vLvP+vec3(e,0.,0.),w)-h0, lvB(vLvP+vec3(0.,e,0.),w)-h0, lvB(vLvP+vec3(0.,0.,e),w)-h0)/e;
  vec3 gv=(viewMatrix*vec4(g,0.)).xyz; normal=normalize(normal-${kind==='rock'?'.05':'.03'}*(gv-dot(gv,normal)*normal)); }`:''}`);
  }; mm.customProgramCacheKey=()=>'lvd'+(kind||'')+tier; mm.needsUpdate=true; }); }
LV.detailMat=detailMat;

// ---------------- the builder: a cursor that walks the level ----------------
const DIRS={E:{ax:'x',s:1},W:{ax:'x',s:-1},N:{ax:'z',s:-1}};
function Builder(L){
  const B={L, c:{x:0,y:0,z:0,dir:'N',w:4,lat:0}, cur:null, seg:0, last:null, gaps:0};
  const H=LV.HZ;
  // world rect from along-range [a,b] (distances from the cursor) and lateral [l0,l1] (offsets from the lane centre)
  B.rect=(a,b,l0,l1)=>{ const c=B.c, d=DIRS[c.dir]; if(d.ax==='x'){ const xa=c.x+d.s*a, xb=c.x+d.s*b; return {x0:Math.min(xa,xb),x1:Math.max(xa,xb),z0:c.z+l0,z1:c.z+l1}; }
    const za=c.z+d.s*a, zb=c.z+d.s*b; return {x0:c.x+l0,x1:c.x+l1,z0:Math.min(za,zb),z1:Math.max(za,zb)}; };
  B.pt=(a,l)=>{ const c=B.c, d=DIRS[c.dir]; return d.ax==='x'?{x:c.x+d.s*a,z:c.z+(l||0)}:{x:c.x+(l||0),z:c.z+d.s*a}; };
  B.adv=(a)=>{ const p=B.pt(a,0); B.c.x=p.x; B.c.z=p.z; };
  B.zone=(r,top,extra)=>{ LV.zones.push(Object.assign({x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,y:top,dir:B.c.dir,seg:B.seg,cam:B.camOverride||null,free:!!B.inBr},extra||{})); };
  /* side-view lanes (E/W, not a pad, not an optional branch) lock depth movement: see LV.laneLock in lvx_run.js */
  B.sideLane=()=>(B.c.dir==='E'||B.c.dir==='W')&&!B.inBr&&!(B.last&&B.last.kind==='pad');
  B.wp=(a,l,y,o)=>{ const p=B.pt(a,l); LV.route.push(Object.assign({x:p.x,z:p.z,y},o||{})); return LV.route[LV.route.length-1]; };
  B.piece=(p)=>{ p.theme=L.theme; p.seg=B.seg; p.dir=B.c.dir; LV.pieces.push(p); return p; };
  B.walk=(r,top,yTop)=>LV.walk.push({x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,top,yTop:yTop||top});
  B.jumpOpts=(gap,dy)=>B.c._launch?(B.c._launch=false,{j:0,dj:0}):({j:(gap>.25||dy>.3)?1:0, dj:(dy>3.0||gap>7.2||(gap>5.2&&dy>1.2))?1:0});
  // hazard waypoints go before the platform's exit waypoint; launchers (springs, vents) replace it
  B.hzw=(w)=>{ const e=B.last&&B.last.endWp; const i=e?LV.route.lastIndexOf(e):-1; if(i>=0) LV.route.splice(i,0,w); else LV.route.push(w); return w; };
  B.launchw=(w)=>{ const e=B.last&&B.last.endWp; const i=e?LV.route.lastIndexOf(e):-1; if(i>=0&&i===LV.route.length-1&&!e.cp) LV.route.pop(); if(B.last) B.last.endWp=null; if(w.spring) B.c._launch=true; LV.route.push(w); return w; };
  B.wpAt=(a,l,y,o)=>{ const p=B.pt(a,l); return Object.assign({x:p.x,z:p.z,y},o||{}); };
  // ---- start
  B.start=(x,y,z,dir,o)=>{ Object.assign(B.c,{x,y,z,dir:dir||'N',w:(o&&o.w)||4}); return B; };
  B.dir=(d)=>{ B.c.dir=d; B.seg++; return B; };
  B.cam=(o)=>{ B.camOverride=o; return B; };
  // ---- a static platform after a gap (kind: 'ground','pad','ledge','stone','deck','metal','ice','root','crystal','cloud','brick')
  B.plat=(len,o)=>{ o=o||{}; const gap=o.gap||0, dy=o.dy||0, w=o.w||B.c.w, off=o.off||0, kind=o.kind||'ledge';
    const top=B.c.y+dy, r=B.rect(gap,gap+len,off-w/2,off+w/2);
    const col=collider(r.x0,r.x1,top-(o.th||TH),top,r.z0,r.z1); if(o.slick) col.solid.slick=true; if(o.conv){ col.solid.data.conv=o.conv[0]; col.solid.data.convAxis=o.conv[1]; }
    B.walk(r,top); B.zone(r,top,Object.assign(kind==='pad'?{free:true}:{},o.zone||{}));
    const p=B.piece({t:'plat',branch:!!B.inBr,kind,x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,top,slick:!!o.slick,depth:o.depth}); Object.defineProperty(p,'solid',{value:col.solid,enumerable:false});
    const T=THEMES[L.theme]||THEMES.jungle, fc=kind==='deck'||kind==='metal'?T.deck:T.rock, cap=kind==='deck'||kind==='metal'?T.deck:o.slick?0x9ad0e8:T.cap;
    const fb=reg(fbBox(r.x0,r.x1,top-(kind==='deck'?.5:Math.min(3,o.depth||2)),top,r.z0,r.z1,fc,cap,o.slick?{roughness:.25}:null)); LV.fallback.push(fb);
    let endWp=null; if(!o.noWp){ const jo=B.jumpOpts(gap,dy); const land=Math.min(gap+1.3,gap+len/2); B.wp(land,off,top,Object.assign(jo,(o.wait||B.c._nextWait)?{c:o.wait||B.c._nextWait}:{},o.wpo||{}));
      if(len>3.4&&!o.short) endWp=B.wp(gap+len-1.2,off,top,o.wpEnd||{}); }
    B.c._nextWait=null; if(o.apples!==false&&gap>1.2) B.arcApples(gap,dy,off);
    B.adv(gap+len); B.c.y=top; B.c.lat=off; B.last={col,r,top,len,kind,p,endWp}; return B; };
  // ---- a turn pad: a square platform; the path leaves it in the new direction
  B.turn=(nd,o)=>{ o=o||{}; const s=o.size||B.c.w+2, gap=o.gap||0, dy=o.dy||0;
    // pad centred on the lane, extended s along the travel direction
    B.plat(s,Object.assign({},o,{gap,dy,w:o.w||s,kind:o.kind||'pad',short:true}));
    const ctr=B.pt(-s/2,0); B.c.x=ctr.x; B.c.z=ctr.z; B.dir(nd); B.adv(s/2); B.c.lat=0;
    B.wp(-1.4,0,B.c.y); return B; };
  // ---- arcs of pickups over a jump (they teach the jump)
  B.arcApples=(gap,dy,off)=>{ const n=Math.max(1,Math.round(gap/2.2)); for(let i=1;i<=n;i++){ const t=i/(n+1), a=gap*t, h=B.c.y+dy*t+2.2*Math.sin(Math.PI*t)+.6; const p=B.pt(a,off||0); placeLumen({x:p.x,d:-p.z,y:h}); } };
  B.apples=(n,o)=>{ o=o||{}; if(B.sideLane()) o=Object.assign({},o,{off:B.c.lat}); const r=B.last.r, top=B.last.top, len=B.last.len; for(let i=0;i<n;i++){ const a=-len+len*(i+.5)/n; const p=B.pt(a,o.off||B.c.lat); placeLumen({x:p.x,d:-p.z,y:top+1.1+(o.h||0)}); } return B; };
  B.crate=(type,a,o)=>{ o=o||{}; if(B.sideLane()&&(o.off!=null||o.stack)){ /* side lane: on the centre line, never stacked (a 2-high stack is a 3.2 m wall) */ if(a==null) a=-B.last.len/2; if(o.stack) a+=(a<0?-1:1)*1.9*o.stack; o=Object.assign({},o,{off:B.c.lat,stack:0}); } const p=B.pt(a==null?-B.last.len/2:a,(o.off!=null?o.off:B.c.lat)); elevCrate(type,p.x,-p.z,(o.y!=null?o.y:B.last.top)+(o.stack||0)*1.6); return B; };
  B.relic=(a,o)=>{ o=o||{}; if(B.sideLane()&&o.off!=null) o=Object.assign({},o,{off:B.c.lat}); const p=B.pt(a,o.off||B.c.lat); placeLumen({x:p.x,d:-p.z,y:(o.y!=null?o.y:B.last.top)+1.4,kind:'relic'}); return B; };
  // ---- checkpoint on the current platform
  B.cp=(a)=>{ const p=B.pt(a==null?-Math.min(2,B.last.len/2):a,B.c.lat); const c={x:p.x,z:p.z,top:B.last.top,crate:elevCrate('checkpoint',p.x,-p.z,B.last.top)}; LV.cps.push(c); LV.route[LV.route.length-1].cp=LV.cps.length;
    // keep patrols off the respawn spot: a walker on this platform whose beat covers the checkpoint keeps to the roomier side
    (LV.HZ.walkers||[]).forEach(g=>{ if(Math.abs(g.top-c.top)>.4) return; const al=g.ax==='x'?c.x:c.z, ot=g.ax==='x'?c.z:c.x; if(Math.abs(g.other-ot)>2.5||al<g.a-2||al>g.b+2) return;
      const lo=(al-2.2)-g.a, hi=g.b-(al+2.2); if(lo>=hi&&lo>=1){ g.b=al-2.2; } else if(hi>=1){ g.a=al+2.2; } else return; g.pos=(g.a+g.b)/2; });
    return B; };
  B.goal=(a)=>{ const p=B.pt(a==null?-B.last.len/2:a,B.c.lat); LV.goal={x:p.x,z:p.z,top:B.last.top,r:B.last.r}; { /* nothing to collect past the finish: drop pickups on this platform beyond the gate */ const D=DIRS[B.c.dir], r=B.last.r, g=p[D.ax]; for(let i=World.collectibles.length-1;i>=0;i--){ const q=World.collectibles[i], m=q.mesh; if(!m||q.kind==='relic') continue; const P=m.position; if(P.x<r.x0-.5||P.x>r.x1+.5||P.z<r.z0-.5||P.z>r.z1+.5||(P[D.ax]-g)*D.s<.6) continue; if(m.parent) m.parent.remove(m); World.collectibles.splice(i,1); } } B.wp(a==null?-B.last.len/2:a,B.c.lat,B.last.top); return B; };
  // ---- side branch: build an optional bit (secret alcove, upper route) with a copy of the cursor; it is not on the bot route
  B.branch=(fn)=>{ const save=JSON.parse(JSON.stringify(B.c)), nw=B.c._nextWait, rt=LV.route.slice(), seg=B.seg, last=B.last, lastEnd=last&&last.endWp, ib=B.inBr; B.inBr=true; try{ fn(B); } finally { B.inBr=ib; } /* restore the route by content: a launcher (spring) in a branch pops the main platform's exit waypoint */ LV.route.length=0; rt.forEach(w=>LV.route.push(w)); Object.assign(B.c,save); B.c._nextWait=nw; B.seg=seg; B.last=last; if(last) last.endWp=lastEnd; return B; };
  return B; }
LV.Builder=Builder;
LV.DIRS=DIRS; LV.TH=TH; LV.solidOut=solidOut; LV.solidIn=solidIn;
})();
