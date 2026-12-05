/* =====================================================================
   GB13 — 1-3 Waterfall Chase: the CLIFF-FORTRESS CLIMB (hand-built level, v3).
   A switchback climb up a 60 m waterfall cliff with a fortress built into it:
     GORGE   run north up the gorge: stepping stones over a stream, a shield guard
     TIER 1  west along the cliff foot (front lane): rock ledges, a wet stone under the falls, a crumbling plank
     TIER 2  east along the fortress walkway (back lane): guard, fire jets, two ledges that slide out of the falls, a rolling log
     TIER 3  west (front lane): wet stones, a bat, a moving stone -> BRANCH pad
               lower = walkway with a fire jet + a guard, upper = back-lane ledges, double jump, golden apple
     TOWER   the routes rejoin and a corner tower climbs to the fortress rampart
     TIER 4  east (back lane): guard, fire jets, a bat, a moving stone -> SUMMIT pad
     TIER 5  east (front lane): the upper falls: stone lifts, a bat, a wet stone, a crumbling plank -> pad
     TIER 6  west (back lane): the sluice rampart: gates that blast water across the walkway, a guard, three sliding ledges -> pad
     FINALE  a short climb and the collapsing rope bridge to the fortress gate at the top
   Lanes: FRONT z[-53,-49], BACK z[-58,-54]; turn pads span both. The camera always looks north (same yaw everywhere),
   so the stick never changes meaning: left/right = along the cliff, up = into the cliff (back lane), down = out.
   Art: one material family per kind of thing — natural rock (cliff, ledges, pads; moss or grass on top), wood (walkways,
   planks, bridge), carved fortress stone (everything that moves), water (layered falls, mist, pools).
   Coordinates: x east, y up, z south (forward = -z). Spawn is fixed by the game at (0,0,-2).
   ===================================================================== */
(function(){
const GB={ on:false, zone:null, solids:new Set(), mats:[], meshes:[], keep:new Set(), told:{}, armed:false, dying:false, lastY:0, t:0 };
window.GB13=GB;
const C={ wall:0x56606c, vent:0x3a3a3a, guard:0xd04030, bird:0x2a2f45, ledge:0xf09a28, rope:0x5a4a3a };
const mat=c=>{ const m=new THREE.MeshLambertMaterial({color:new THREE.Color(c).multiplyScalar(.6)}); m.userData.gb=true; GB.mats.push(m); return m; };
let M={};
function reg(me){ me.userData.gb=true; me.userData.rr44=true; me.userData.rr44Skinned=true; World.root.add(me); GB.meshes.push(me); return me; }
const STD=(name,col,o)=>{ let m; try{ const src=RR44.surfMat(name); m=new THREE.MeshStandardMaterial(Object.assign({map:src.map,normalMap:src.normalMap,roughness:.9,metalness:0,color:col||0xffffff},o||{})); }catch(_){ m=new THREE.MeshStandardMaterial({color:col||0x888888,roughness:.9}); } m.userData.rr44=true; return m; };
const INV=new THREE.MeshBasicMaterial({visible:false});
// a plain box by its min/max corners (ghost colliders, vents, small visual bits)
function box(x0,x1,y0,y1,z0,z1,color,solid){ const me=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0), (solid==='ghost'||!color)?INV:(M[color]||(M[color]=mat(color))));
  me.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); reg(me);
  let s=null; if(solid){ s=World.addSolid(me,me.position,{x:(x1-x0)/2,y:(y1-y0)/2,z:(z1-z0)/2},solid==='wall'?'wall':'plat',{}); s.gb=true; GB.solids.add(s); }
  return {mesh:me,solid:s}; }
const lum=(x,z,y)=>placeLumen({x,d:-z,y});
const FL=[-53,-49], BL=[-58,-54], BOTH=[-58,-49], TH=1.0, CLIFF=-58, TOP=60;
// ---------------- the Blender level art (tools/blender/level_1-3.py -> assets/levels/l13_art.glb) ----------------
// Static scenery (cliff, rocks, walkways, masonry, ground) comes from the GLB; colliders and moving parts stay here.
// If the GLB is not loaded yet the level falls back to the procedural art below.
const ART13={ready:false,scene:null,hot:new Map()}; GB.ART13=ART13;
try{ if(THREE.GLTFLoader) new THREE.GLTFLoader().load('assets/levels/l13_art.glb',g=>{ ART13.scene=g.scene;
    g.scene.traverse(o=>{ if(o.isMesh){ const ms=Array.isArray(o.material)?o.material:[o.material]; ms.forEach(m=>{ m.userData.rr44=true; m.metalness=0; if(m.map){ m.map.anisotropy=4; } }); } });
    ART13.ready=true; },undefined,e=>console.warn('[GB13] art glb',e)); }catch(e){ console.warn('[GB13] art',e); }
function artMesh(name){ const o=ART13.scene&&ART13.scene.getObjectByName(name); if(!o) return null; const m=o.isMesh?o:o.children.find(c=>c.isMesh); if(!m) return null;
  const c=new THREE.Mesh(m.geometry,m.material); c.castShadow=true; c.receiveShadow=true; c.userData.rr44=true; c.userData.rr44Skinned=true; return c; }
function artHot(mat){ if(!ART13.hot.has(mat)){ const h=mat.clone(); h.color=new THREE.Color(1,.5,.36); h.emissive=new THREE.Color(0x5a1000); h.userData.rr44=true; ART13.hot.set(mat,h); } return ART13.hot.get(mat); }
function addArt(){ const g=new THREE.Group(); g.name='GB13_ART';
  ['L13_Cliff','L13_Rocks','L13_Kit'].forEach(n=>{ const o=ART13.scene.getObjectByName(n); if(o) g.add(o.clone()); });
  g.traverse(o=>{ o.userData.gb=true; o.userData.rr44=true; o.userData.rr44Skinned=true; if(o.isMesh){ o.receiveShadow=true; o.castShadow=!/Cliff/.test(o.name+(o.parent&&o.parent.name)); } });
  reg(g); GB.artOn=true; }

// ---------------- noise ----------------
const hsh=(x,y,z)=>{ const h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return h-Math.floor(h); };
function vn(x,y,z){ const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z), s=t=>t*t*(3-2*t), u=s(x-xi),v=s(y-yi),w=s(z-zi), L=(a,b,t)=>a+(b-a)*t, c=(i,j,k)=>hsh(xi+i,yi+j,zi+k);
  return L(L(L(c(0,0,0),c(1,0,0),u),L(c(0,1,0),c(1,1,0),u),v),L(L(c(0,0,1),c(1,0,1),u),L(c(0,1,1),c(1,1,1),u),v),w); }
function fbm3(x,y,z,o){ let a=0,f=1,s=0,amp=1; for(let i=0;i<(o||3);i++){ a+=vn(x*f,y*f,z*f)*amp; s+=amp; amp*=.5; f*=2.03; } return a/s; }
const sstep=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };

// ---------------- a tileable layered-rock texture (strata, cracks, grain, a little moss) + its normal map ----------------
function pvn(x,y,P,sd){ const xi=Math.floor(x), yi=Math.floor(y), s=t=>t*t*(3-2*t), u=s(x-xi), v=s(y-yi), h=(i,j)=>hsh(((xi+i)%P+P)%P,((yi+j)%P+P)%P,sd); return (h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v; }
function pfbm(x,y,P,o,sd){ let a=0,amp=1,s=0,f=1; for(let i=0;i<o;i++){ a+=pvn(x*f,y*f,P*f,sd+i*13)*amp; s+=amp; amp*=.5; f*=2; } return a/s; }
const ROCKTEX={};
function rockTex(key,pal,o){ if(ROCKTEX[key]) return ROCKTEX[key]; o=o||{}; const N=(typeof qual==='function'&&qual()==='low')?256:512;
  const cv=document.createElement('canvas'); cv.width=cv.height=N; const cx=cv.getContext('2d'), img=cx.createImageData(N,N), d=img.data, H=new Float32Array(N*N);
  const lerp=(a,b,t)=>a+(b-a)*t, ramp=t=>{ t=Math.max(0,Math.min(1,t)); const i=t<.5?0:1, k=t<.5?t*2:(t-.5)*2; return [0,1,2].map(c=>lerp(pal[i][c],pal[i+1][c],k)); };
  // stretched rock blocks (periodic voronoi): dark cracks between them, each block lit a little from above, grain + strata inside
  const CX=3, CY=5, pts=[]; for(let j=0;j<CY;j++) for(let i=0;i<CX;i++) pts.push([i+.15+.7*hsh(i,j,3),j+.15+.7*hsh(i,j,7)]);
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const u=x/N, v=y/N;
    const wu=u+(pfbm(u*4,v*4,4,3,11)-.5)*.06, wv=v+(pfbm(u*4,v*4,4,3,17)-.5)*.05, px=wu*CX, py=wv*CY, ci=Math.floor(px), cj=Math.floor(py);
    let f1=9,f2=9,id=0,dy=0; for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ const ii=((ci+di)%CX+CX)%CX, jj=((cj+dj)%CY+CY)%CY, p=pts[jj*CX+ii], qx=ci+di+(p[0]-ii), qy=cj+dj+(p[1]-jj);
      const ddx=(px-qx)*.8, ddy=(py-qy)*1.25, dd=Math.sqrt(ddx*ddx+ddy*ddy); if(dd<f1){ f2=f1; f1=dd; id=jj*CX+ii; dy=py-qy; } else if(dd<f2) f2=dd; }
    const edge=sstep(.01,.08,f2-f1), g=pfbm(u*32,v*32,32,3,5), w=pfbm(u*8,v*8,8,3,1), tone=hsh(id,1,9), st=Math.sin((v*CY*3+w)*Math.PI*2)*.5+.5;
    const lit=sstep(.6,-.5,dy);                                   // brighter toward the top of each block
    let h=edge*(.6+.15*lit)+g*.18+w*.12+st*.04;
    let c=ramp(.12+tone*.42+g*.22+w*.14+lit*.18+st*.05); c=c.map(k=>k*(.42+.58*edge));
    if(o.moss){ const m=sstep(.55,.75,pfbm(u*3,v*3,3,3,41))*sstep(.3,-.6,dy)*edge*.9 + (1-edge)*.25*sstep(.5,.7,pfbm(u*6,v*6,6,2,43)); c=[lerp(c[0],72,m),lerp(c[1],112,m),lerp(c[2],44,m)]; }
    const i=y*N+x; d[i*4]=c[0]; d[i*4+1]=c[1]; d[i*4+2]=c[2]; d[i*4+3]=255; H[i]=h; }
  cx.putImageData(img,0,0);
  const nc=document.createElement('canvas'); nc.width=nc.height=N; const nx=nc.getContext('2d'), ni=nx.createImageData(N,N), nd=ni.data, k=o.bump||4;
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const l=H[y*N+((x-1+N)%N)], r=H[y*N+((x+1)%N)], up=H[((y-1+N)%N)*N+x], b=H[((y+1)%N)*N+x]; let ax=-(r-l)*k, ay=(b-up)*k, az=1; const L=Math.hypot(ax,ay,az);
    const i=(y*N+x)*4; nd[i]=(ax/L*.5+.5)*255; nd[i+1]=(ay/L*.5+.5)*255; nd[i+2]=(az/L*.5+.5)*255; nd[i+3]=255; }
  nx.putImageData(ni,0,0);
  const map=new THREE.CanvasTexture(cv), nrm=new THREE.CanvasTexture(nc); [map,nrm].forEach(t=>{ t.wrapS=t.wrapT=THREE.RepeatWrapping; try{ t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy()); }catch(_){} }); map.encoding=THREE.sRGBEncoding;
  return ROCKTEX[key]={map,normalMap:nrm}; }

// ---------------- materials (one family per kind of thing) ----------------
const MK={};
function kit(){ if(MK.rock) return MK;
  const T=(k,o,key)=>RR44.makeTex(k,o,key);
  const mk=(t,o,vc)=>{ const m=new THREE.MeshStandardMaterial(Object.assign({map:t.map,normalMap:t.normalMap,roughness:.92,metalness:0,vertexColors:vc!==false},o||{})); m.userData.rr44=true; return m; };
  const RT=rockTex('rock',[[64,58,50],[132,120,102],[200,188,164]],{moss:true}); const lift=o=>Object.assign({emissive:new THREE.Color(.3,.29,.27),emissiveMap:RT.map},o||{}); MK.rock=mk(RT,lift());
  MK.cliff=mk(RT,lift({side:THREE.DoubleSide}));
  MK.moss =mk(T('moss',{},'moss'),{color:new THREE.Color(1.5,1.55,1.3)});
  MK.grass=mk(T('grass',{},'grass'));
  MK.wood =mk(T('wood',{},'wood'),{roughness:.82});
  MK.woodHot=mk(T('wood',{},'wood'),{roughness:.82,color:0xff7050,emissive:new THREE.Color(0x5a1000)});
  MK.pale =mk(T('wood',{base:'#c2a676',dark:'#6a5232',light:'#ead2a0'},'gbPale'),{roughness:.88});
  MK.fort =mk(T('flag',{base:'#9a9482',dark:'#5a564a',light:'#cfc8b0',moss:true},'gbFort'),{roughness:.86});
  MK.wet  =mk(rockTex('wet',[[30,44,54],[70,98,112],[140,176,190]]),{roughness:.16,metalness:.15});
  MK.iron =new THREE.MeshStandardMaterial({color:0x34343a,roughness:.45,metalness:.8}); MK.iron.userData.rr44=true;
  MK.rope =new THREE.MeshStandardMaterial({color:0x7a5a36,roughness:.95}); MK.rope.userData.rr44=true;
  MK.dark =new THREE.MeshBasicMaterial({color:0x0b0908}); MK.dark.userData.rr44=true;
  MK.gold =new THREE.MeshBasicMaterial({color:0xffc24a}); MK.gold.userData.rr44=true;
  MK.cyan =new THREE.MeshBasicMaterial({color:0x5ae8ff}); MK.cyan.userData.rr44=true;
  return MK; }
function whiteCol(g,c){ const n=g.attributes.position.count, a=new Float32Array(n*3).fill(c==null?1:c); g.setAttribute('color',new THREE.BufferAttribute(a,3)); return g; }
// merge simple geometries (each gets made non-indexed; position/normal/uv/color)
function merge(list){ const parts=list.map(g=>{ const n=g.index?g.toNonIndexed():g; if(!n.attributes.color) whiteCol(n); return n; });
  const out=new THREE.BufferGeometry(); ['position','normal','uv','color'].forEach(k=>{ const sz=parts[0].attributes[k].itemSize; let len=0; parts.forEach(p=>len+=p.attributes[k].array.length); const a=new Float32Array(len); let o=0; parts.forEach(p=>{ a.set(p.attributes[k].array,o); o+=p.attributes[k].array.length; }); out.setAttribute(k,new THREE.BufferAttribute(a,sz)); });
  return out; }
// a box geometry placed in world space (for merging), uv in metres / S
function boxAt(x0,x1,y0,y1,z0,z1,S,col){ const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0); g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); worldUV(g,S||2); whiteCol(g,col); return g; }
// a beam between two points
function beamGeo(a,b,t,col){ const d=new THREE.Vector3().subVectors(b,a), L=d.length(); const g=new THREE.BoxGeometry(t,t,L); worldUVLocal(g,1.5);
  const m=new THREE.Matrix4().lookAt(a,b,new THREE.Vector3(0,1,0)); g.applyMatrix4(m); g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2); whiteCol(g,col); return g; }
function worldUV(g,S){ const P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv; for(let i=0;i<P.count;i++){ const x=P.getX(i),y=P.getY(i),z=P.getZ(i), nx=Math.abs(N.getX(i)), ny=Math.abs(N.getY(i));
  if(ny>.5) U.setXY(i,z/S,x/S); else if(nx>.5) U.setXY(i,z/S,y/S); else U.setXY(i,x/S,y/S); } }
function worldUVLocal(g,S){ const P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv; for(let i=0;i<P.count;i++){ const x=P.getX(i),y=P.getY(i),z=P.getZ(i), nx=Math.abs(N.getX(i)), ny=Math.abs(N.getY(i));
  if(ny>.5) U.setXY(i,x/S,z/S); else if(nx>.5) U.setXY(i,z/S,y/S); else U.setXY(i,x/S,y/S); } }
// a parametric grid surface: fn(u,v)->[x,y,z]
function grid(nu,nv,fn,uvfn,flip){ const pos=[],uv=[],idx=[];
  for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){ const u=i/nu,v=j/nv,p=fn(u,v); pos.push(p[0],p[1],p[2]); const t=uvfn?uvfn(u,v,p):[u,v]; uv.push(t[0],t[1]); }
  for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1; if(flip) idx.push(a,c,b,b,c,d); else idx.push(a,b,c,b,d,c); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); return g; }

// ---------------- natural rock: a lumpy block with a flat top, its underside shaped by bottomAt(x,z) ----------------
function rockMesh(x0,x1,y0,y1,z0,z1,o){ o=o||{}; const w=x1-x0,h=y1-y0,d=z1-z0, sg=o.seg||1.1;
  const g=new THREE.BoxGeometry(w,h,d,Math.max(1,Math.round(w/sg)),Math.max(1,Math.round(h/sg)),Math.max(1,Math.round(d/sg)));
  const cx=(x0+x1)/2, cy=(y0+y1)/2, cz=(z0+z1)/2, P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv, n=P.count, col=new Float32Array(n*3);
  const J=o.jit==null?.2:o.jit, S=o.uvs||6.5, sd=o.seed!=null?o.seed:((x0*1.37+z0*.71+y1*.3)%50), tint=o.tint||[1,1,1];
  for(let i=0;i<n;i++){ const ox=P.getX(i)+cx, oy=P.getY(i)+cy, oz=P.getZ(i)+cz; let x=ox,y=oy,z=oz;
    const top=oy>y1-1e-3, bot=oy<y0+1e-3;
    let yb=y0; if(o.bottomAt){ yb=o.bottomAt(ox,oz); y=y1-(y1-yb)*((y1-oy)/(h||1)); }
    const dx=(fbm3(ox*.45+sd,oy*.45,oz*.45,3)-.5)*2, dy=(fbm3(ox*.45,oy*.45+sd,oz*.45+3,3)-.5)*2, dz=(fbm3(ox*.45+7,oy*.45,oz*.45+sd,3)-.5)*2;
    x+=dx*J*1.4; z+=dz*J*1.4; if(!top) y+=dy*J*(bot?3:1)-(bot?Math.abs(dy)*J*2:0);
    P.setXYZ(i,x-cx,y-cy,z-cz);
    const nx=Math.abs(N.getX(i)), ny=Math.abs(N.getY(i));
    if(ny>.5) U.setXY(i,x/S,z/S); else if(nx>.5) U.setXY(i,z/S,y/S); else U.setXY(i,x/S,y/S);
    const ao=top?1:Math.max(0,Math.min(1,(y-yb)/Math.max(.6,y1-yb))), v=(.72+.28*Math.sqrt(ao))*(.9+fbm3(x*.18,y*.18,z*.18+sd,2)*.2);
    col[i*3]=v*tint[0]; col[i*3+1]=v*tint[1]; col[i*3+2]=v*tint[2]; }
  g.setAttribute('color',new THREE.BufferAttribute(col,3)); g.computeVertexNormals();
  const side=o.mat||MK.rock, topm=o.top||side;
  const me=new THREE.Mesh(g,[side,side,topm,side,side,side]); me.position.set(cx,cy,cz); me.castShadow=true; me.receiveShadow=true; return me; }

// ---------------- colliders + deferred visuals ----------------
const WALK=[], JOBS=[], ART=[]; GB.ART=ART; GB.WALK=WALK;      // WALK: walkable volumes (rock supports must not grow into the space above them); JOBS: visuals built once every collider exists
function collider(x0,x1,y0,y1,z0,z1,kind){ const me=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),INV); me.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); reg(me);
  const s=World.addSolid(me,me.position,{x:(x1-x0)/2,y:(y1-y0)/2,z:(z1-z0)/2},kind||'plat',{}); s.gb=true; GB.solids.add(s); return {mesh:me,solid:s}; }
const walk=(x0,x1,z0,z1,top,yTop)=>WALK.push({x0,x1,z0,z1,top,yTop:yTop||top});
function child(parent,vis){ vis.position.sub(parent.position); parent.add(vis); return vis; }
// a rock platform: kind 'ledge' (mossy top, wedge back into the cliff), 'pad' (grass top, big outcrop), 'stone' (stepping stone)
function rock(x0,x1,top,lane,kind,o){ o=o||{}; const c=collider(x0,x1,top-TH,top,lane[0],lane[1]); walk(x0,x1,lane[0],lane[1],top);
  if(o.slick) c.solid.slick=true;
  if(!GB.useArt) JOBS.push(()=>rockVis(x0,x1,top,lane,kind||'ledge',o)); return c; }
function rockVis(x0,x1,top,lane,kind,o){
  const front=lane[1], drop=kind==='pad'?[2.4,7.5]:kind==='stone'?[1.6,1.6]:[1.5,6.5];
  ART.push({t:'rock',x0,x1,top,z0:lane[0],z1:lane[1],kind,slick:!!o.slick});
  const below=WALK.filter(w=>w.yTop<top-.4&&w.x1>x0-1.6&&w.x0<x1+1.6);
  let zBack=kind==='stone'?lane[0]:-61.5;
  if(kind!=='stone') below.forEach(w=>{ if(w.z1<=lane[0]+.01&&top-TH-.2<w.yTop+4.6) zBack=Math.max(zBack,w.z1+.25); });
  const bottomAt=(x,z)=>{ const t=Math.max(0,Math.min(1,(front-z)/(front-CLIFF))); let b=top-drop[0]-(drop[1]-drop[0])*Math.pow(t,1.3);
    for(const w of below){ if(x>w.x0-1.6&&x<w.x1+1.6&&z>w.z0-.6&&z<w.z1+.6) b=Math.max(b,w.yTop+4.6); } return Math.min(b,top-TH-.1); };
  const wet=o.slick, mtop=wet?MK.wet:kind==='pad'?MK.grass:MK.moss, mside=wet?MK.wet:MK.rock;
  const me=rockMesh(x0-.05,x1+.05,top-drop[1],top,zBack,front+.08,{bottomAt,mat:mside,top:mtop,jit:kind==='pad'?.24:.16,tint:wet?[.85,.95,1.05]:null}); reg(me);
  if(zBack>CLIFF+.5){ // no room to reach the cliff: hang it on two chains instead
    [x0+.45,x1-.45].forEach(x=>{ const a=new THREE.Vector3(x,top-.3,lane[0]+.25), b=new THREE.Vector3(x,top+5.5,CLIFF-.2); const g=beamGeo(a,b,.09); const ch=new THREE.Mesh(g,MK.iron); reg(ch); }); }
  return me; }
// a wooden walkway: plank deck, a beam along the front, braces down into the cliff
function deck(x0,x1,top,lane,o){ const c=collider(x0,x1,top-TH,top,lane[0],lane[1]); walk(x0,x1,lane[0],lane[1],top); if(!GB.useArt) JOBS.push(()=>deckVis(x0,x1,top,lane,o||{})); return c; }
function deckVis(x0,x1,top,lane,o){ const gs=[]; ART.push({t:'deck',x0,x1,top,z0:lane[0],z1:lane[1]});
  const dk=new THREE.BoxGeometry(x1-x0,.42,lane[1]-lane[0]+.15); dk.translate((x0+x1)/2,top-.21,(lane[0]+lane[1])/2); const P=dk.attributes.position, N=dk.attributes.normal, U=dk.attributes.uv;
  for(let i=0;i<P.count;i++){ const x=P.getX(i),y=P.getY(i),z=P.getZ(i); if(Math.abs(N.getY(i))>.5) U.setXY(i,z/2.6,x/2); else if(Math.abs(N.getX(i))>.5) U.setXY(i,z/2.6,y/2); else U.setXY(i,y/2.6,x/2); }
  whiteCol(dk); gs.push(dk);
  gs.push(boxAt(x0,x1,top-.85,top-.4,lane[1]-.1,lane[1]+.22,2,.7));                      // front beam
  if(lane[0]<=CLIFF+.01) gs.push(boxAt(x0,x1,top-.8,top-.4,CLIFF-.6,CLIFF+.25,2,.6));      // ledger into the rock
  const below=WALK.filter(w=>w.yTop<top-.4&&w.x1>x0-1&&w.x0<x1+1);
  for(let x=x0+.8;x<x1-.3;x+=2.6){ const a=new THREE.Vector3(x,top-.6,lane[1]-.1), b=new THREE.Vector3(x,top-4.2,CLIFF-.4);
    const clear=!below.some(w=>x>w.x0-.6&&x<w.x1+.6&&w.yTop+2.4>top-4.2&&w.z1>CLIFF);
    if(clear) gs.push(beamGeo(a,b,.26,.75)); else gs.push(beamGeo(a,new THREE.Vector3(x,top+4.5,CLIFF-.2),.08,.5)); }
  const me=new THREE.Mesh(merge(gs),MK.wood); me.castShadow=true; me.receiveShadow=true; reg(me); return me; }
// carved fortress stone (everything that moves): returns a visual to hang under a collider
function mechVis(x0,x1,top,lane,glow){ const g=new THREE.Group();
  const am=GB.useArt&&artMesh('K_Mech');
  if(am){ am.position.set((x0+x1)/2,top,(lane[0]+lane[1])/2); am.scale.set((x1-x0)/3,1,(lane[1]-lane[0])/4); g.add(am); }
  else { const blk=rockMesh(x0,x1,top-1.25,top,lane[0],lane[1],{mat:MK.fort,jit:.035,seg:1.6,uvs:2.2}); g.add(blk); }
  const strip=new THREE.Mesh(new THREE.BoxGeometry(x1-x0-.5,.13,.06),glow||MK.gold); strip.position.set((x0+x1)/2,top-.5,lane[1]+.05); g.add(strip);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(x1-x0-.5,.13,.06),glow||MK.gold); cap.position.set((x0+x1)/2,top-.5,lane[0]-.05); g.add(cap);
  return g; }
// a stone walkway of the fortress rampart (back lane)
function rampart(x0,x1,top,lane){ const c=collider(x0,x1,top-TH,top,lane[0],lane[1]); walk(x0,x1,lane[0],lane[1],top);
  if(!GB.useArt) JOBS.push(()=>{ ART.push({t:'rampart',x0,x1,top,z0:lane[0],z1:lane[1]}); const below=WALK.filter(w=>w.yTop<top-.4&&w.x1>x0-1.6&&w.x0<x1+1.6);
    const me=rockMesh(x0,x1,top-3,top,CLIFF-1.2,lane[1]+.06,{mat:MK.fort,top:MK.fort,jit:.03,seg:1.6,uvs:2.4,bottomAt:(x,z)=>{ let b=top-1.3-1.7*Math.max(0,Math.min(1,(lane[1]-z)/4)); for(const w of below){ if(x>w.x0-1.6&&x<w.x1+1.6&&z>w.z0-.6&&z<w.z1+.6) b=Math.max(b,w.yTop+4.6); } return Math.min(b,top-TH-.1); }}); reg(me);
    const gs=[]; for(let x=x0+.6;x<x1-.3;x+=3) gs.push(boxAt(x-.35,x+.35,top-2.4,top-.2,lane[1]-.05,lane[1]+.25,2.2,.8));   // corbels under the front lip
    const cb=new THREE.Mesh(merge(gs),MK.fort); reg(cb); });
  return c; }
// a fortress wall set into the cliff behind a walkway: crenellated, with dark arched doorways
function facade(x0,x1,base,h,doors){ ART.push({t:'facade',x0,x1,base,h,doors:doors||[]}); if(GB.useArt) return; const gs=[boxAt(x0,x1,base,base+h,CLIFF-1.2,CLIFF-.12,2.4,.92)];
  for(let x=x0+.4;x<x1-.6;x+=1.5) gs.push(boxAt(x,x+.8,base+h,base+h+.8,CLIFF-1.1,CLIFF-.2,2.4,.85));
  gs.push(boxAt(x0-.5,x0+.4,base,base+h+1.4,CLIFF-1.2,CLIFF+.15,2.4,.75)); gs.push(boxAt(x1-.4,x1+.5,base,base+h+1.4,CLIFF-1.2,CLIFF+.15,2.4,.75));
  const me=new THREE.Mesh(merge(gs),MK.fort); me.receiveShadow=true; reg(me);
  (doors||[]).forEach(dx=>{ const s=new THREE.Shape(); s.moveTo(-.75,0); s.lineTo(-.75,1.7); s.absarc(0,1.7,.75,Math.PI,0,true); s.lineTo(.75,0); s.lineTo(-.75,0);
    const d=new THREE.Mesh(new THREE.ShapeGeometry(s,12),MK.dark); d.position.set(dx,base,CLIFF-.1); reg(d);
    const fr=new THREE.Mesh(merge([boxAt(dx-1,dx-.75,base,base+1.8,CLIFF-.2,CLIFF-.02,1.5,.8),boxAt(dx+.75,dx+1,base,base+1.8,CLIFF-.2,CLIFF-.02,1.5,.8),boxAt(dx-1,dx+1,base+2.45,base+2.75,CLIFF-.2,CLIFF-.02,1.5,.8)]),MK.fort); reg(fr); }); }

// ---------------- hazards + moving parts ----------------
const HZ={ retract:[], crumble:[], fire:[], guards:[], birds:[], movers:[], logs:[], lifts:[], sluices:[] };
GB.HZ=HZ;
function retractLedge(x0,x1,top,phase){ const c=collider(x0,x1,top-TH,top,BL[0],BL[1]); walk(x0,x1,BL[0],BL[1],top); child(c.mesh,mechVis(x0,x1,top,BL,MK.gold));
  // the slot in the rock it slides into
  const sl=new THREE.Mesh(merge([boxAt(x0-.35,x1+.35,top-1.55,top-1.3,CLIFF-.35,CLIFF+.05,2,.7),boxAt(x0-.35,x1+.35,top+.05,top+.3,CLIFF-.35,CLIFF+.05,2,.7),boxAt(x0-.35,x0-.1,top-1.55,top+.3,CLIFF-.35,CLIFF+.05,2,.7),boxAt(x1+.1,x1+.35,top-1.55,top+.3,CLIFF-.35,CLIFF+.05,2,.7)]),MK.fort); reg(sl);
  const hole=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0+.2,1.35),MK.dark); hole.position.set((x0+x1)/2,top-.62,CLIFF-.12); reg(hole);
  HZ.retract.push({...c,home:c.mesh.position.z,phase,off:0,hx:c.mesh.position.x}); }
function crumble(x0,x1,top,lane){ const c=collider(x0,x1,top-TH,top,lane[0],lane[1]); walk(x0,x1,lane[0],lane[1],top);
  const gs=[], n=Math.max(3,Math.round((x1-x0)/.62)), w=(x1-x0)/n;
  for(let i=0;i<n;i++){ const a=x0+i*w+.03, j=(hsh(i,x0,top)-.5)*.08; gs.push(boxAt(a,a+w-.06,top-.32+j,top+j*.5,lane[0]+.05+j,lane[1]-.05-j,1.6)); }
  gs.push(boxAt(x0+.15,x1-.15,top-.55,top-.32,lane[0]+.4,lane[0]+.7,1.6,.6)); gs.push(boxAt(x0+.15,x1-.15,top-.55,top-.32,lane[1]-.7,lane[1]-.4,1.6,.6));
  const ap=GB.useArt&&artMesh((x1-x0)>2.75?'K_Plank3':'K_Plank25');
  if(ap){ ap.position.set((x0+x1)/2,top,(lane[0]+lane[1])/2); ap.scale.set((x1-x0)/((x1-x0)>2.75?3:2.5),1,(lane[1]-lane[0])/4); child(c.mesh,ap); }
  else { const v=new THREE.Mesh(merge(gs),MK.pale); v.castShadow=true; child(c.mesh,v); }
  // hung on two chains from the rock above (the chains stay when the plank drops)
  const ch=new THREE.Mesh(merge([x0+.3,x1-.3].map(x=>beamGeo(new THREE.Vector3(x,top-.1,lane[0]+.35),new THREE.Vector3(x,top+5.2,CLIFF-.2),.07))),MK.iron); reg(ch);
  HZ.crumble.push({...c,home:c.mesh.position.clone(),st:0,t:0,vy:0}); }
function mover(cx,top,lane,amp,spd,phase){ const c=collider(cx-1.5,cx+1.5,top-TH,top,lane[0],lane[1]); walk(cx-1.5-amp,cx+1.5+amp,lane[0],lane[1],top); child(c.mesh,mechVis(cx-1.5,cx+1.5,top,lane,MK.cyan));
  HZ.movers.push({...c,cx,amp,spd,phase}); }
function lift(x0,x1,y0,y1,lane,spd,phase){ const c=collider(x0,x1,y0-TH,y0,lane[0],lane[1]); walk(x0,x1,lane[0],lane[1],y0,y1); child(c.mesh,mechVis(x0,x1,y0,lane,MK.cyan));
  // chains up to an iron ring in the rock
  const ch=new THREE.Mesh(merge([beamGeo(new THREE.Vector3(x0+.4,y0-.2,lane[0]+.3),new THREE.Vector3((x0+x1)/2,y1+6,CLIFF-.2),.08),beamGeo(new THREE.Vector3(x1-.4,y0-.2,lane[0]+.3),new THREE.Vector3((x0+x1)/2,y1+6,CLIFF-.2),.08)]),MK.iron); child(c.mesh,ch);
  HZ.lifts.push({...c,y0,y1,spd,phase,base:c.mesh.position.y}); }
function log(x0,x1,top,lane,push){ const c=collider(x0,x1,top-TH,top,lane[0],lane[1]); walk(x0,x1,lane[0],lane[1],top); c.solid.data.conv=push; c.solid.data.convAxis='z';
  const r=TH/2+.15, cg=new THREE.CylinderGeometry(r,r,x1-x0,18); whiteCol(cg); const cyl=reg(new THREE.Mesh(cg,MK.wood)); cyl.castShadow=true;
  cyl.rotation.z=Math.PI/2; cyl.position.set((x0+x1)/2,top-r,(lane[0]+lane[1])/2-1.35); const c2=cyl.clone(), c3=cyl.clone(); c2.position.z+=1.35; c3.position.z+=2.7; reg(c2); reg(c3);
  const ax=new THREE.Mesh(merge([boxAt(x0-.5,x0-.1,top-2.2,top-.6,lane[0],lane[1],2,.7),boxAt(x1+.1,x1+.5,top-2.2,top-.6,lane[0],lane[1],2,.7)]),MK.wood); reg(ax);
  HZ.logs.push({cyl,push,lane,all:[cyl,c2,c3]}); }
function fire(x,top,lane,phase){ const vent=box(x-.6,x+.6,top,top+.15,lane[0]+.2,lane[1]-.2,C.vent,false);
  const hg=new THREE.Group(); hg.position.set(x,top,(lane[0]+lane[1])/2); reg(hg); const h={type:'fire',mesh:hg,w:1.5,dep:lane[1]-lane[0]-.3,vent:vent.mesh};
  const fl=reg(new THREE.Mesh(new THREE.BoxGeometry(1.0,3.4,lane[1]-lane[0]-.4),new THREE.MeshBasicMaterial({color:0xff5a14,transparent:true,opacity:.9,depthWrite:false})));
  fl.material.userData.gb=true; fl.position.set(x,top+1.7,(lane[0]+lane[1])/2); HZ.fire.push({x,top,lane,phase,fl,on:false,h}); }
function fireArt(f){ const h=f.h; if(h.rrFire||!window.skinFire) return; try{ skinFire(h); }catch(_){ return; } if(!h.rrFire) return; h.vent.visible=false; f.fl.visible=false;
  const b=new THREE.Box3().setFromObject(h.flame); const fh=Math.max(.5,b.max.y-b.min.y); h.flame.scale.y*=3.6/fh; }
const FJ={ period:2.8, on:1.1, warn:.45 };
const SL={ period:3.2, on:1.3, warn:.7 };
function guard(a,b,top,lane){ const g=new THREE.Group(); let model=null; try{ if(window.RR51) model=RR51.make('sentinel'); }catch(_){ model=null; }
  const body=model||new THREE.Mesh(new THREE.BoxGeometry(1.1,1.8,1.1),M[C.guard]||(M[C.guard]=mat(C.guard))); if(model){ model.scale.setScalar(.85); model.position.y=1.15; model.rotation.y=Math.PI/2; } else body.position.y=.9; const sh=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,.16,18),STD('wood',0xc89a60)); sh.rotation.z=Math.PI/2; sh.position.set(.75,1.05,0); sh.name='shield'; sh.castShadow=true;
  const boss=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),STD('darkRock',0xd8c070,{metalness:.6,roughness:.4})); boss.position.set(.86,1.05,0); g.add(boss);
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.8,6),STD('wood',0x7a5434)); sp.position.set(-.1,1.5,.62); const tip=new THREE.Mesh(new THREE.ConeGeometry(.13,.4,6),STD('darkRock',0xc0c4c8,{metalness:.7,roughness:.35})); tip.position.set(-.1,3.05,.62); g.add(tip);
  g.add(body,sh,sp); g.userData.gb=true; reg(g); const z=(lane[0]+lane[1])/2; g.position.set((a+b)/2,top,z);
  HZ.guards.push({g,a,b,top,z,x:(a+b)/2,dir:1,dead:false,spd:2.4,cool:0,model,e:{moving:true,dead:false}}); }
function bird(x,y,z,amp,spd,phase,axis){ let model=null; try{ if(window.RR51) model=RR51.make('bat'); }catch(_){ model=null; }
  if(model){ const g=new THREE.Group(); model.scale.setScalar(1.5); model.position.y=-.55; g.add(model); reg(g); g.position.set(x,y,z); const dummy=new THREE.Object3D(); HZ.birds.push({g,wl:dummy,wr:dummy,x,y,z,amp,spd,phase,axis:axis||'y',dead:0,model,e:{moving:true,dead:false}}); return; }
  const g=new THREE.Group(); const m=M[C.bird]||(M[C.bird]=mat(C.bird));
  const body=new THREE.Mesh(new THREE.BoxGeometry(1.0,.6,.7),m); const wl=new THREE.Mesh(new THREE.BoxGeometry(.3,.08,1.6),m), wr=wl.clone();
  wl.position.z=.9; wr.position.z=-.9; const beak=new THREE.Mesh(new THREE.BoxGeometry(.35,.2,.2),M[C.ledge]||(M[C.ledge]=mat(C.ledge))); beak.position.x=.6;
  g.add(body,wl,wr,beak); reg(g); g.position.set(x,y,z); HZ.birds.push({g,wl,wr,x,y,z,amp,spd,phase,axis:axis||'y',dead:0}); }

// ---------------- water: layered falls, mist, pools, sluice torrents ----------------
const WTR=[], MIST=[], SPLASH=[]; const TX={};
function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.encoding=THREE.sRGBEncoding; return t; }
function texes(){ if(TX.a) return TX;
  TX.a=canvasTex(64,256,(x,w,h)=>{ x.fillStyle='rgba(120,196,228,.78)'; x.fillRect(0,0,w,h);
    for(let i=0;i<90;i++){ const px=Math.random()*w, ww=1+Math.random()*4, y=Math.random()*h, hh=30+Math.random()*120, light=Math.random()<.6; const g=x.createLinearGradient(0,y,0,y+hh);
      const c=light?'235,250,255':'60,130,170', a=light?.25+Math.random()*.5:.2+Math.random()*.3; g.addColorStop(0,'rgba('+c+',0)'); g.addColorStop(.5,'rgba('+c+','+a+')'); g.addColorStop(1,'rgba('+c+',0)'); x.fillStyle=g; x.fillRect(px,y,ww,hh); x.fillRect(px,y-h,ww,hh); } });
  TX.b=canvasTex(64,256,(x,w,h)=>{ for(let i=0;i<60;i++){ const px=Math.random()*w, ww=1+Math.random()*3, y=Math.random()*h, hh=40+Math.random()*140; const g=x.createLinearGradient(0,y,0,y+hh);
      g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(.45,'rgba(255,255,255,'+(.45+Math.random()*.5)+')'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(px,y,ww,hh); x.fillRect(px,y-h,ww,hh); } });
  TX.soft=canvasTex(64,64,(x,w,h)=>{ const g=x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,.9)'); g.addColorStop(.5,'rgba(255,255,255,.35)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,w,h); });
  TX.foam=canvasTex(128,128,(x,w,h)=>{ for(let i=0;i<140;i++){ const a=Math.random()*6.283, r=Math.pow(Math.random(),.7)*56, px=64+Math.cos(a)*r, py=64+Math.sin(a)*r, s=3+Math.random()*9; const g=x.createRadialGradient(px,py,0,px,py,s); g.addColorStop(0,'rgba(255,255,255,'+(.5+Math.random()*.4)*(1-r/64)+')'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(px-s,py-s,s*2,s*2); } });
  TX.vine=canvasTex(64,256,(x,w,h)=>{ x.strokeStyle='#2e4a1c'; x.lineWidth=3; x.beginPath(); for(let y=0;y<=h;y+=4){ const px=32+Math.sin(y*.05)*6; y?x.lineTo(px,y):x.moveTo(px,y); } x.stroke();
    for(let y=6;y<h-4;y+=9){ const px=32+Math.sin(y*.05)*6, s=Math.random()<.5?-1:1, gc=['#3f7a2a','#5a9a34','#4e8a2e','#6cae3c'][Math.floor(Math.random()*4)]; x.fillStyle=gc; x.beginPath(); x.ellipse(px+s*9,y,10,5,s*.5,0,6.283); x.fill(); } });
  TX.bow=canvasTex(256,128,(x,w,h)=>{ const cols=['255,60,60','255,160,40','255,240,80','80,220,90','70,150,255','150,90,240']; for(let i=0;i<cols.length;i++){ x.strokeStyle='rgba('+cols[i]+',.55)'; x.lineWidth=5; x.beginPath(); x.arc(128,128,110-i*5,Math.PI,0); x.stroke(); } });
  TX.bow.wrapS=TX.bow.wrapT=THREE.ClampToEdgeWrapping;
  return TX; }
function edgeMat(map,color,op,blend){ const m=new THREE.MeshBasicMaterial({map,color,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,fog:true});
  if(blend) m.blending=THREE.AdditiveBlending;
  m.onBeforeCompile=sh=>{ sh.vertexShader='attribute float edge;\nvarying float vEdge;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvEdge=edge;');
    sh.fragmentShader='varying float vEdge;\n'+sh.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\ndiffuseColor.a*=vEdge;'); };
  m.userData.rr44=true; return m; }
function addEdge(g,fn){ const uv=g.attributes.uv, n=uv.count, e=new Float32Array(n); for(let i=0;i<n;i++) e[i]=fn(i); g.setAttribute('edge',new THREE.BufferAttribute(e,1)); }
// a waterfall from y1 down to y0 in front of the cliff at x[x0,x1]: two scrolling layers bulging out of a gully, foam + mist at the foot
function falls(x0,x1,y0,y1,o){ o=o||{}; const T=texes(), w=x1-x0, h=y1-y0, nu=8, nv=Math.max(4,Math.round(h/2.5)), zb=o.z||(CLIFF+.35);
  const mk=(dz,sp,map,col,op,wide)=>{ const t=map.clone(); t.needsUpdate=true; t.repeat.set(w/4,h/(o.long||11));
    const g=grid(nu,nv,(u,v)=>{ const x=x0-wide+(w+2*wide)*u, y=y0+h*v; const bul=(1-Math.pow(2*u-1,2))*(.5+.4*vn(x*.4,y*.15,3)); return [x,y,zb+dz+bul*.9]; },(u,v)=>[u,v],false);
    const U=g.attributes.uv; addEdge(g,i=>{ const u=U.getX(i), v=U.getY(i); return sstep(0,.22,u)*sstep(1,.78,u)*(.35+.65*sstep(0,.04,v))*sstep(1,.985,v); });
    for(let i=0;i<U.count;i++) U.setXY(i,U.getX(i)*w/4,U.getY(i)*h/(o.long||11));
    const m=edgeMat(t,col,op); const me=new THREE.Mesh(g,m); me.renderOrder=3; reg(me); WTR.push({m:me,t,sp}); return me; };
  mk(0,o.sp||1.3,T.a,0xffffff,.92,0); mk(.22,(o.sp||1.3)*1.7,T.b,0xffffff,.8,-.25); mk(.42,(o.sp||1.3)*2.3,T.b,0xe8f8ff,.45,-.6);
  // top lip: a bright band where the water leaves the edge
  const lip=new THREE.Mesh(new THREE.PlaneGeometry(w*.9,.8),edgeMat(T.b,0xffffff,.7)); addEdge(lip.geometry,i=>i<2?1:0); lip.position.set((x0+x1)/2,y1-.3,zb+.6); reg(lip);
  if(o.foot!==false){ const cx=(x0+x1)/2, fz=o.footZ||(CLIFF+2.2), fy=y0+.08;
    const fm=new THREE.Mesh(new THREE.PlaneGeometry(w*1.25,3.4),new THREE.MeshBasicMaterial({map:T.foam,transparent:true,opacity:.7,depthWrite:false})); fm.rotation.x=-Math.PI/2; fm.position.set(cx,fy+.05,fz); fm.material.userData.rr44=true; reg(fm); MIST.push({foam:fm,s:1});
    for(let i=0;i<4;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:T.soft,color:0xf4fbff,transparent:true,opacity:.32,depthWrite:false})); sp.material.userData.rr44=true; const s=4+i*1.6; sp.scale.set(s*1.3,s,1); sp.position.set(cx+(i-1.5)*w*.3,fy+1+i*.7,CLIFF+1.6); reg(sp); MIST.push({sp,x:sp.position.x,y:sp.position.y,ph:i*1.7,s}); }
    SPLASH.push({x0:x0+.4,x1:x1-.4,y:fy,z:CLIFF+1.2,rate:o.rate||10}); }
  return {x0,x1,y0,y1}; }
function pool(x0,x1,z0,z1,y){ const g=new THREE.PlaneGeometry(x1-x0,z1-z0); const t=texes().b.clone(); t.needsUpdate=true; t.repeat.set((x1-x0)/6,(z1-z0)/6);
  const base=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0x0e4462})); base.material.userData.rr44=true; whiteCol(g); base.rotation.x=-Math.PI/2; base.position.set((x0+x1)/2,y,(z0+z1)/2); base.receiveShadow=true; reg(base);
  const sh=new THREE.Mesh(g.clone(),new THREE.MeshBasicMaterial({map:t,color:0xbfe6ff,transparent:true,opacity:.16,depthWrite:false})); sh.material.userData.rr44=true; sh.rotation.x=-Math.PI/2; sh.position.set((x0+x1)/2,y+.03,(z0+z1)/2); reg(sh); WTR.push({m:sh,t,sp:.12}); }
function vine(x,y,len){ const T=texes(); const g=new THREE.PlaneGeometry(.9,len); const m=new THREE.MeshStandardMaterial({map:T.vine,transparent:true,alphaTest:.45,side:THREE.DoubleSide,roughness:.9}); m.userData.rr44=true;
  const t=T.vine.clone(); t.needsUpdate=true; t.repeat.set(1,len/4); m.map=t; whiteCol(g); const me=new THREE.Mesh(g,m); me.position.set(x,y-len/2,CLIFF+.05+Math.random()*.08); reg(me); }
// a sluice gate in the fortress wall: when it opens, a torrent arcs out over the walkway and shoves Rumble off the front edge
function sluice(x,top,lane,phase){ const T=texes(), gy=top+4.6;
  const fr=new THREE.Mesh(merge([boxAt(x-1.7,x+1.7,gy-.5,gy-.15,CLIFF-.4,CLIFF+.45,2,.8),boxAt(x-1.7,x+1.7,gy+1.4,gy+1.9,CLIFF-.4,CLIFF+.45,2,.8),boxAt(x-1.7,x-1.25,gy-.5,gy+1.9,CLIFF-.4,CLIFF+.45,2,.8),boxAt(x+1.25,x+1.7,gy-.5,gy+1.9,CLIFF-.4,CLIFF+.45,2,.8)]),MK.fort); reg(fr);
  const hole=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.6),MK.dark); hole.position.set(x,gy+.62,CLIFF-.05); reg(hole);
  const hg=new THREE.BoxGeometry(2.4,1.5,.18); worldUVLocal(hg,1.2); whiteCol(hg); const hatch=new THREE.Mesh(hg,MK.wood); hatch.position.set(x,gy+.62,CLIFF+.2); reg(hatch);
  const bars=new THREE.Mesh(merge([boxAt(x-1.2,x+1.2,gy+.15,gy+.3,CLIFF+.28,CLIFF+.36,1,.4),boxAt(x-1.2,x+1.2,gy+.95,gy+1.1,CLIFF+.28,CLIFF+.36,1,.4)]),MK.iron); hatch.add(bars); bars.position.set(-x,-(gy+.62),-(CLIFF+.2));
  const mk=(map,op,sp,dz)=>{ const t=map.clone(); t.needsUpdate=true; t.repeat.set(.7,1.2);
    const g=grid(6,14,(u,v)=>{ const xx=x-1.3+2.6*u, z=CLIFF+.3+(lane[1]-CLIFF-1.1)*(1-Math.pow(1-v,2.4))+dz, y=gy+.1-(gy-top+.1)*Math.pow(v,1.4); return [xx,y,z]; },(u,v)=>[u*.7,(1-v)*1.2],false);
    addEdge(g,i=>{ const u=(i%7)/6, v=Math.floor(i/7)/14; return sstep(0,.18,u)*sstep(1,.82,u)*sstep(1,.92,v); });
    const me=new THREE.Mesh(g,edgeMat(t,0xffffff,op)); me.renderOrder=3; reg(me); WTR.push({m:me,t,sp}); return me; };
  const s1=mk(T.a,1,2.4,0), s2=mk(T.b,1,3.4,.15), s3=mk(T.b,.8,4.2,.32);
  const drip=new THREE.Mesh(new THREE.PlaneGeometry(.5,gy-top),edgeMat(T.b,0xffffff,.8)); addEdge(drip.geometry,()=>1); drip.position.set(x,(gy+top)/2,CLIFF+.45); reg(drip); const dt0=T.b.clone(); dt0.needsUpdate=true; drip.material.map=dt0; WTR.push({m:drip,t:dt0,sp:2.5});
  HZ.sluices.push({x,top,lane,phase,sheets:[s1,s2,s3],hatch,hy:gy+.62,drip,on:false}); walk(x-1.2,x+1.2,lane[0],lane[1],top); }
function waterTick(dt,t){ for(const w of WTR) w.t.offset.y+=dt*w.sp;
  for(const m of MIST){ if(m.sp){ const k=.5+.5*Math.sin(t*.9+m.ph); m.sp.material.opacity=.22+.14*k; m.sp.position.y=m.y+Math.sin(t*.6+m.ph)*.4; m.sp.scale.set(m.s*1.3*(1+.08*k),m.s*(1+.08*k),1); } else if(m.foam){ m.foam.rotation.z+=dt*.15; } }
  if(window.Particles) for(const s of SPLASH){ if(Math.random()<dt*s.rate) Particles.spawn(s.x0+Math.random()*(s.x1-s.x0),s.y+.3,s.z+Math.random()*.8,0xffffff,1,{spd:2.6,size:.3,life:.65,grav:-3}); } }

// ---------------- the cliff, the canyon walls, the cliff top ----------------
const FALLS=[{cx:-19,w:8},{cx:12,w:5}];
function cDepth(x,y){ let d=.35+3.2*fbm3(x*.065,y*.085,1.3,3)+1.1*fbm3(x*.24,y*.2,9.1,2)+1.2*Math.pow(Math.abs(Math.sin(x*.21+fbm3(x*.03,y*.05,2.2,2)*4)),3);
  const st=(y/4.6+.35*fbm3(x*.05,y*.05,4.4,2))%1; d+=.55*sstep(.75,.95,st);              // strata: a shelf every few metres
  for(const f of FALLS) d+=2.6*Math.exp(-Math.pow((x-f.cx)/(f.w*.75),2));              // gullies carved by the falls
  return d; }
const topY=x=>TOP+2.2*(fbm3(x*.06,7.7,2.2,3)-.5);
function cliffBuild(){ const X0=-64,X1=50, nu=Math.round((X1-X0)/1.35), nv=Math.round((TOP+2)/1.35);
  const g=grid(nu,nv,(u,v)=>{ const x=X0+(X1-X0)*u, yt=topY(x), y=-1+(yt+1)*v; return [x,y,CLIFF-.2-cDepth(x,y)]; },(u,v,p)=>[p[0]/11,p[1]/11]);
  const P=g.attributes.position, N=g.attributes.normal, n=P.count, col=new Float32Array(n*3);
  for(let i=0;i<n;i++){ const x=P.getX(i), y=P.getY(i), d=-(P.getZ(i)-CLIFF+.2), ny=N.getY(i);
    const band=fbm3(x*.02,y*.11,6.6,2), warm=sstep(.35,.7,band); let r=(.95-.07*Math.max(0,d-1))*(.86+.2*fbm3(x*.05,y*.05,3.3,2)), gg=r*(.97-.07*warm), b=r*(.95-.2*warm); r*=1+.06*warm; let wet=0; for(const f of FALLS) wet=Math.max(wet,Math.exp(-Math.pow((x-f.cx)/(f.w*.8),2)));
    const moss=sstep(.18,.55,ny)*(.75+.25*fbm3(x*.3,y*.3,2,2)) + .25*sstep(.55,.8,fbm3(x*.08,y*.12,5,3));
    r=r*(1-moss*.55)+.38*moss; gg=gg*(1-moss*.55)+.62*moss; b=b*(1-moss*.55)+.24*moss;
    r*=1-wet*.35; gg*=1-wet*.28; b*=1-wet*.18;
    const fade=sstep(0,4,y)*.25+.75; col[i*3]=r*fade; col[i*3+1]=gg*fade; col[i*3+2]=b*fade; }
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const me=new THREE.Mesh(g,MK.cliff); reg(me);
  // canyon walls at both ends (they slope down toward the camera)
  const wall=(xp,dir)=>{ const nz=24, nv2=34; const g2=grid(nz,nv2,(u,v)=>{ const z=CLIFF-1+33*u, yt=topY(xp+u*9)*(1-u*.62); const y=-1+(yt+1)*v; return [xp+dir*(.3+2*fbm3(z*.08,y*.09,dir*3,3)+.6*fbm3(z*.3,y*.25,dir,2)),y,z]; },(u,v,p)=>[p[2]/11,p[1]/11],dir<0);
    whiteCol(g2,.9); const P2=g2.attributes.position, N2=g2.attributes.normal, c2=g2.attributes.color; for(let i=0;i<P2.count;i++){ const m=sstep(.2,.6,N2.getY(i)); c2.setXYZ(i,.9*(1-m*.5)+.36*m,.9*(1-m*.5)+.6*m,.9*(1-m*.5)+.22*m); }
    const w=new THREE.Mesh(g2,MK.cliff); reg(w); };
  wall(-58.2,-1); wall(46.2,1);
  // cliff top: grass plateau that runs back out of sight
  const tg=grid(nu,6,(u,v)=>{ const x=X0-6+(X1-X0+12)*u, yt=topY(x); return [x,yt+v*v*3+(v?(fbm3(x*.1,v*3,1)-.5)*1.5:0),CLIFF-.2-cDepth(x,yt)-v*38]; },(u,v,p)=>[p[0]/3,p[2]/3],true);
  whiteCol(tg,.85); const top=new THREE.Mesh(tg,MK.grass); top.receiveShadow=true; reg(top); }

// ---------------- dressing (Blender kit props, all visual, kept off the jump lanes) ----------------
const PADS=[[-40,-28,8.8],[24,36,16],[-8,-.5,22.4],[-44,-34,24],[-3.5,3,35.2],[32,45,40],[-17,-3,46.4],[-56,-48,50.4]];
function dressArt(){ const P=[], R=(a,b)=>a+Math.random()*(b-a), add=(n,x,y,z,s,r)=>P.push([n,x,y,z,s,r==null?R(0,6.28):r]);
  if(!window.RR_NKIT||!RR_NKIT.parts) return;
  const TREES=['CommonTree_1','CommonTree_2','CommonTree_3','CommonTree_4','CommonTree_5'], BUSH=['Bush_Common','Bush_Common_Flowers','Fern_1','Plant_1_Big','Flower_3_Group','Flower_4_Group'], ROCK=['Rock_Moss_1','Rock_Moss_2','Rock_Moss_3'];
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  // gorge: trees on both rims, plants along the walls, rocks by the stream, reeds in the water
  for(let z=5;z>-26;z-=5.5){ add(pick(TREES),-8.2+R(-.6,.6),7,z+R(-1,1),R(.8,1.05)); add(pick(TREES),8.2+R(-.6,.6),7,z+R(-1,1),R(.8,1.05)); add(pick(BUSH),-5.3,0,z+R(-2,2),R(.7,1)); add(pick(BUSH),5.3,0,z+R(-2,2),R(.7,1)); }
  add('Rock_Moss_3',-4.6,-1.2,-16,.9); add('Rock_Moss_1',4.6,-1.2,-14,.8); add('Log_Mossy',-4.2,0,-22,1,.4); add('Reeds',-4.4,-1.2,-18,1); add('Reeds',4.2,-1.2,-13,1); add('M_Cattails',3.9,-1.2,-19,1);
  // cliff foot: low plants only (the camera looks across this strip); reeds round the pools
  for(let x=-54;x<44;x+=3.2){ if(x>-7&&x<7) continue; add(Math.random()<.6?pick(['Grass_Common_Tall','Grass_Wispy_Tall','Fern_1','Clover_1']):pick(ROCK),x+R(-1,1),0,R(-48.6,-46.5),R(.6,.9)); }
  [[-27,-11,-57.9,-51.8],[6,18,-57.9,-53.2],[-6,6,-20,-12]].forEach(([a,b,z0,z1])=>{ for(let x=a;x<=b;x+=1.7){ add(pick(['Pebble_Round_1','Pebble_Round_2','Pebble_Round_3','Rock_Moss_1']),x+R(-.3,.3),z1>-13?-1.2:0,z1+R(-.1,.3),R(.5,.8)); } });
  [-27,-25.5,-12.5,-11,5.5,18.5].forEach(x=>add(Math.random()<.5?'Reeds':'M_Cattails',x,0,R(-56,-51.5),R(.9,1.2)));
  [[-12,-27],[12,-27],[-18,-26.5],[18,-26.5]].forEach(([x,z])=>add(pick(TREES),x,0,z,R(.9,1.1)));
  // pads: plants on the back corners, ruin columns where the routes turn, grass hanging over the front edge
  PADS.forEach(([a,b,y])=>{ add(pick(BUSH),a+.9,y,-57.2,R(.7,.95)); add(pick(BUSH),b-.9,y,-57.2,R(.7,.95)); add('Ruin_Column',a+.6,y,-49.6,.55,0); add('Ruin_Column',b-.6,y,-49.6,.55,0);
    for(let x=a+1.3;x<b-1.2;x+=2.3) add('Trim_Grass',x,y+.02,-49.05,1,0); });
  // fortress: banners hung over the walkways, braziers at the doors, broken ruins at the back edge
  [[-6,10.4],[1,10.4],[-36,33.6],[-26,33.6],[-19,33.6],[17,40],[25.5,40],[31,40]].forEach(([x,y])=>add('CT_Banner',x,y+2.6,-58.6,.55,0));
  [[-27.4,8.8],[-14.6,8.8],[-40.8,33.6],[-14.6,33.6]].forEach(([x,y])=>add('Ruin_Broken',x,y,-57.6,.7));
  [[-10,10.4],[3,10.4],[-31,33.6],[15,40]].forEach(([x,y])=>add('CT_Brazier',x,y,-57.5,.45,0));
  // summit gate: an arch over the bridge's far end, a tower and trees on the exit shelf
  add('Ruin_Arch',38.6,53.6,-51,1.05,Math.PI/2); add('CT_Tower',43.2,53.6,-56.4,.55,0); add('CT_Banner',40,56.6,-58.6,.7,0); add(pick(TREES),45,53.6,-50.5,.8); add('Bush_Common_Flowers',41.5,53.6,-49.6,.9); add('CT_Brazier',39.5,53.6,-49.6,.5,0); add('CT_Brazier',39.5,53.6,-52.6,.5,0);
  // cliff top: a tree line against the sky, jungle hills behind
  for(let x=-64;x<52;x+=4.6){ const y=topY(x); add(pick(TREES.concat(['Pine_1','Pine_2','CartoonTree_Round','CartoonTree_Layered'])),x+R(-1.4,1.4),y-.3,R(-66,-61),R(1,1.45)); }
  for(let x=-60;x<50;x+=7) add(pick(BUSH),x+R(-2,2),topY(x)-.2,R(-60.5,-59.5),R(1,1.4));
  add('Back_jungle',-6,TOP-14,-112,1.35,0);
  try{ (window.RR_nkitBuild||nkitBuild)(P); }catch(e){ console.warn('[GB13] dress',e); }
  // vines hanging down the rock
  for(let i=0;i<46;i++){ const x=-60+Math.random()*104; if(FALLS.some(f=>Math.abs(x-f.cx)<f.w*.7)) continue; vine(x,R(8,TOP-1),R(3,9)); }
  // a faint rainbow in the spray of the main falls
  const bow=new THREE.Mesh(new THREE.PlaneGeometry(16,8),new THREE.MeshBasicMaterial({map:texes().bow,transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending})); bow.material.userData.rr44=true; bow.position.set(-19,2.6,CLIFF+1.4); reg(bow);
  GB.dressN=P.length; }

// ---------------- layout (all hand-placed) ----------------
const L={
  bridge:{x0:-51,x1:38,z0:-52.6,z1:-49.4,top:53.6,board:1.0, spans:[[-51,-21,[-40,-39,-29]],[-17,9,[-8,-7,2]],[13,38,[20,21,30,31]]], islands:[[-21,-17],[9,13]]},
  exit:{x0:38,x1:46,top:53.6}, goal:{x:42.5,z:-51},
  cps:[ {x:-34,z:-51,top:8.8}, {x:30,z:-51,top:16}, {x:-3,z:-51,top:22.4}, {x:-39,z:-51,top:24}, {x:-.5,z:-51,top:35.2}, {x:38.5,z:-51,top:40}, {x:-11,z:-51,top:46.4}, {x:-52,z:-56,top:50.4} ],
};
GB.L=L;
function buildLayout(){ M={}; kit(); GB.useArt=ART13.ready; GB.artOn=false; for(const k in HZ) HZ[k]=[]; WTR.length=0; MIST.length=0; SPLASH.length=0; WALK.length=0; JOBS.length=0;
  // ---- colliders for the cliff and canyon ends ----
  box(-64,50,-2,TOP+4,-66,CLIFF,0,'wall'); box(-64,-58,-2,TOP+4,CLIFF,-26,0,'wall'); box(46,50,-2,TOP+4,CLIFF,-26,0,'wall');
  // ---- GORGE: spawn, a stream to hop, a shield guard ----
  const ground=(x0,x1,z0,z1,y)=>{ const c=collider(x0,x1,y-2,y,z0,z1); walk(x0,x1,z0,z1,y); if(!GB.useArt) JOBS.push(()=>{ ART.push({t:'ground',x0,x1,z0,z1,y}); const me=rockMesh(x0,x1,y-2.5,y,z0,z1,{mat:MK.rock,top:MK.grass,jit:.12,seg:2.2,uvs:4}); reg(me); }); return c; };
  ground(-6,6,-12,6,0); ground(-6,6,-32,-20,0);
  [[-10,-6],[6,10]].forEach(([a,b])=>{ box(a,b,-2,7,-26,8,0,'wall'); if(GB.useArt) return; const me=rockMesh(a,b,-2,7,-26.5,8,{mat:MK.rock,top:MK.grass,jit:.22,seg:1.4}); reg(me); });
  box(-10,10,-2,7,6,8,0,'wall');
  pool(-6,6,-20,-12,-1.15);
  rock(-2.6,-.2,0,[-15.7,-13.3],'stone'); rock(.2,2.6,0,[-18.7,-16.3],'stone');
  guard(-4,4,0,[-27,-25]);
  [[0,-5],[0,-9],[-1.4,-14.5],[1.4,-17.5],[-3,-23],[3,-29]].forEach(([x,z])=>lum(x,z,0));
  // ---- CLIFF FOOT ----
  ground(-58,46,-58,-32,0); ground(-58,-6,-32,-26,0); ground(6,46,-32,-26,0);
  [[-2,-38],[-5,-46]].forEach(([x,z])=>lum(x,z,0));
  falls(-23,-15,0,TOP+.2,{rate:16}); pool(-27,-11,-57.9,-51.8,.06);
  falls(10,14,0,TOP+.2,{sp:1.5,rate:9}); pool(6,18,-57.9,-53.2,.06);
  // ---- TIER 1 (front lane, west): ledges, wet stone under the falls, a crumbling plank ----
  rock(-10,-7.5,1.6,FL); rock(-14,-11.5,3.2,FL); rock(-18.5,-16,4.6,FL,'ledge',{slick:true}); crumble(-22.5,-20,6.0,FL); rock(-27,-24.5,7.4,FL);
  [[-8.75,1.6],[-12.75,3.2],[-17.25,4.6],[-21.25,6],[-25.75,7.4]].forEach(([x,y])=>lum(x,-51,y));
  rock(-40,-28,8.8,BOTH,'pad');                                                                           // T1 pad, CP1
  // ---- TIER 2 (back lane, east): fortress walkway behind the falls, guard, fire jets, sliding ledges, rolling log ----
  deck(-28,-14,8.8,BL); guard(-25,-16,8.8,BL);
  deck(-12,4,10.4,BL); facade(-12.5,4.5,10.4,5.2,[-8.5,.5]); fire(-7,10.4,BL,0); fire(-1,10.4,BL,1.4);
  retractLedge(6,9,11.6,0); retractLedge(11,14,12.8,3);
  log(16,22,14.0,BL,2.0);
  rock(24,36,16,BOTH,'pad');                                                                              // T2 pad, CP2
  [[-24,-56,8.8],[-18,-56,8.8],[-10,-56,10.4],[-4,-56,10.4],[2,-56,10.4],[7.5,-56,11.6],[12.5,-56,12.8],[19,-56,14],[28,-53,16]].forEach(([x,z,y])=>lum(x,z,y));
  // ---- TIER 3 (front lane, west): wet stones, a bat, a moving stone, the BRANCH pad ----
  rock(19,22,17.6,FL,'ledge',{slick:true}); rock(14.5,17.5,19.2,FL,'ledge',{slick:true}); rock(10,13,20.8,FL,'ledge',{slick:true});
  bird(13.75,20.0,-51,2.6,2.2,0,'y');
  mover(5,21.6,FL,2.3,1.1,0);
  rock(-8,-.5,22.4,BOTH,'pad');                                                                           // BRANCH pad, CP3
  [[20.5,-51,17.6],[16,-51,19.2],[11.5,-51,20.8],[5,-51,21.6],[-4,-51,22.4]].forEach(([x,z,y])=>lum(x,z,y));
  //   lower (safe): front-lane walkway with a fire jet and a guard
  deck(-34,-8,22.4,FL); fire(-11.5,22.4,FL,.6); guard(-30,-15,22.4,FL);
  [[-14,-51],[-20,-51],[-26,-51],[-32,-51]].forEach(([x,z])=>lum(x,z,22.4));
  //   upper (optional): back-lane ledges up from the branch pad — double jump, a sliding ledge, the golden apple, a crumbling plank
  rock(-13,-10,25.6,BL); retractLedge(-19,-16,27.0,.5); rock(-25,-22,28.4,BL); crumble(-31,-28,28.4,BL);
  placeLumen({x:-23.5,d:56,y:28.4+1.4,kind:'relic'}); lum(-11.5,-56,25.6); lum(-17.5,-56,27); lum(-29.5,-56,28.4);
  // ---- TOWER: the routes rejoin (CP4), a corner climb to the rampart ----
  rock(-44,-34,24,BOTH,'pad');
  rock(-48.5,-45.5,25.6,FL); crumble(-53,-50,27.2,FL); rock(-56,-53,28.8,BL,'ledge',{slick:true}); retractLedge(-51,-48,30.4,2.0); rock(-46.5,-43.5,32,BL);
  [[-47,-51,25.6],[-51.5,-51,27.2],[-54.5,-56,28.8],[-49.5,-56,30.4],[-45,-56,32]].forEach(([x,z,y])=>lum(x,z,y));
  // ---- TIER 4 (back lane, east): guard, fire jets, a bat, a moving stone, the SUMMIT pad ----
  deck(-41.5,-14,33.6,BL); facade(-42,-13.5,33.6,5.4,[-33.5,-24]); guard(-38,-31,33.6,BL);
  fire(-22,33.6,BL,0); fire(-17.5,33.6,BL,1.4);
  bird(-27,35.4,-56,1.9,2.2,1,'y');
  mover(-9,34.4,BL,2.5,1.0,1.6);
  rock(-3.5,3,35.2,BOTH,'pad');                                                                           // SUMMIT pad, CP5
  [[-35,-56,33.6],[-24,-56,33.6],[-20,-56,33.6],[-9,-56,34.4]].forEach(([x,z,y])=>lum(x,z,y));
  // ---- TIER 5 (front lane, east): the upper falls — stone lifts, a bat, a wet stone, a crumbling plank ----
  rock(6.5,9,36.4,FL);
  lift(11,14,36.4,39.6,FL,1.6,0);
  bird(15.6,40.4,-51,1.6,2.0,.6,'y');
  rock(17,20,39.2,FL,'ledge',{slick:true}); crumble(22,24.5,40,FL);
  lift(26.5,29.5,38,42,FL,1.4,1.5);
  rock(32,45,40,BOTH,'pad');                                                                              // T5 pad, CP6
  [[7.75,-51,36.4],[12.5,-51,38],[18.5,-51,39.2],[23.25,-51,40],[28,-51,40],[35,-51,40]].forEach(([x,z,y])=>lum(x,z,y));
  // ---- TIER 6 (back lane, west): the sluice rampart, a guard, three sliding ledges ----
  rampart(14,32,40,BL); facade(13.5,32.5,40,6.6,[]); sluice(28.5,40,BL,0); sluice(22.5,40,BL,1.6); guard(15,19.5,40,BL);
  retractLedge(9,12,41.6,0); retractLedge(4,7,43.2,2.7); retractLedge(-1,2,44.8,1.4);
  rock(-17,-3,46.4,BOTH,'pad');                                                                           // T6 pad, CP7
  [[30.5,-56,40],[25.5,-56,40],[20,-56,40],[10.5,-56,41.6],[5.5,-56,43.2],[.5,-56,44.8]].forEach(([x,z,y])=>lum(x,z,y));
  // ---- TIER 7 (back lane, west): a moving stone through the falls, the fire walk, a bat -> the west pad; a rock step up to the bridge ----
  mover(-21.5,46.4,BL,2.0,1.2,0); rock(-30,-27.5,47.6,BL);
  deck(-40,-32,47.6,BL); facade(-40.5,-31.5,47.6,5.2,[-36]); fire(-33.6,47.6,BL,0); fire(-38.4,47.6,BL,1.4);
  bird(-42.5,49.6,-56,1.6,2.1,.3,'y'); rock(-46,-43.5,49,BL);
  rock(-56,-48,50.4,BOTH,'pad');                                                                          // west pad, CP8
  rock(-55.5,-51.5,52,FL,'ledge');                                                                        // step up to the bridge
  [[-21.5,-56,46.4],[-28.75,-56,47.6],[-33,-56,47.6],[-36,-56,47.6],[-39,-56,47.6],[-44.75,-56,49],[-53.5,-51,52]].forEach(([x,z,y])=>lum(x,z,y));
  // ---- FINALE: the long rope bridge east in three spans (rock islands in front of each fall); it collapses behind Rumble ----
  const B=L.bridge; GB.boards=[];
  B.islands.forEach(([a,b])=>rock(a,b,B.top,[B.z0,B.z1],'ledge'));
  B.spans.forEach(([x0,x1,gaps])=>{
    for(let x=x0; x<x1-.01; x+=B.board){ if(gaps.includes(Math.round(x))) continue;
      const c=collider(x+.04,x+B.board-.04,B.top-.3,B.top,B.z0,B.z1); let pv=GB.useArt&&artMesh('K_Board_'+'abc'[Math.round(x)%3<0?0:Math.round(x)%3]);
      if(pv){ pv.position.set(x+B.board/2,B.top,(B.z0+B.z1)/2); pv.rotation.y=(hsh(x,1,2)-.5)*.05; } else { pv=new THREE.Mesh(boxAt(x+.05,x+B.board-.05,B.top-.22,B.top,B.z0,B.z1,1.4),MK.wood); pv.castShadow=true; }
      child(c.mesh,pv);
      GB.boards.push({x0:x,x1:x+B.board,m:c.mesh,v:pv,s:c.solid,home:c.mesh.position.clone(),state:0,t:0,vy:0,cold:pv.material,hot:GB.useArt?artHot(pv.material):MK.woodHot}); }
    walk(x0,x1,B.z0,B.z1,B.top);
    const gs=[]; const rail=(z)=>{ const n=Math.max(1,Math.round((x1-x0)/4.4)), st=(x1-x0)/n; for(let i=0;i<=n;i++){ const x=x0+i*st; gs.push(boxAt(x-.12,x+.12,B.top-.8,B.top+1.2,z-.12,z+.12,1.2,.8)); }
      const pts=[]; for(let x=x0;x<=x1+.01;x+=.5){ const k=((x-x0)%st)/st; pts.push(new THREE.Vector3(x,B.top+1.05-Math.sin(k*Math.PI)*.35,z)); }
      const tb=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.round((x1-x0)*4),.05,5,false); whiteCol(tb); gs.push(tb); };
    rail(B.z0-.15); rail(B.z1+.15); const rm=new THREE.Mesh(merge(gs),MK.rope); reg(rm);
    box(x0,x1,B.top,B.top+4,B.z0-1,B.z0-.2,0,'ghost'); box(x0,x1,B.top,B.top+4,B.z1+.2,B.z1+.6,0,'ghost'); });
  [[-46,-51],[-36,-51],[-25,-51],[-19,-51],[-12,-51],[-3,-51],[5,-51],[11,-51],[17,-51],[25,-51],[34,-51]].forEach(([x,z])=>lum(x,z,53.6));
  // ---- EXIT: a rock shelf with the fortress gate ----
  rock(L.exit.x0,L.exit.x1,L.exit.top,BOTH,'pad');
  // ---- checkpoints (each also breaks on its own as Rumble crosses its pad) ----
  GB.cps=L.cps.map(c=>({...c,crate:elevCrate('checkpoint',c.x,-c.z,c.top)})); GB.cpCur=null;
  // ---- visuals that need every collider first ----
  JOBS.forEach(f=>{ try{ f(); }catch(e){ console.warn('[GB13] art',e); } });
  if(GB.useArt) addArt(); else cliffBuild();
  dressArt();
}

// ---------------- hazards tick ----------------
function aabbHit(cx,cy0,cy1,cz,hw,hd){ const p=Player.pos; return Math.abs(p.x-cx)<hw+.4&&Math.abs(p.z-cz)<hd+.4&&p.y<cy1&&p.y+1.6>cy0; }
function hazTick(dt){ GB.t+=dt; const t=GB.t, P=Player, p=P.pos;
  // sliding ledges: out 2.6 s (shaking for the last .5), into the rock for 1.4 s
  for(const r of HZ.retract){ const u=((t+r.phase)%4+4)%4, want=u<2.6?0:-5.2; const sp=u<2.6?10:16; const prev=r.off;
    r.off+=Math.max(-sp*dt,Math.min(sp*dt,want-r.off)); const dz=r.off-prev; r.mesh.position.z=r.home+r.off; r.solid.c.z=r.home+r.off;
    r.mesh.position.x=r.hx+((u>2.1&&u<2.6)?Math.sin(t*70)*.06:0);
    if(P.standingOn===r.solid&&dz) p.z+=dz; r.out=r.off>-.3; r.u=u; }
  // crumbling planks: .5 s after Rumble lands they fall, and come back 3 s later
  for(const c of HZ.crumble){
    if(c.st===0&&P.grounded&&P.standingOn===c.solid){ c.st=1; c.t=0; }
    if(c.st===1){ c.t+=dt; c.mesh.position.x=c.home.x+Math.sin(c.t*80)*.07; if(c.t>.5){ c.st=2; c.t=0; c.vy=0; solidOut(c.solid); try{ Audio2.noise(.2,.2,500); }catch(_){} } }
    if(c.st===2){ c.t+=dt; c.vy-=30*dt; c.mesh.position.y+=c.vy*dt; if(c.t>3) crumbleReset(c); } }
  // movers (sideways) and lifts (up and down)
  for(const m of HZ.movers){ const nx=m.cx+Math.sin(t*m.spd+m.phase)*m.amp, dx=nx-m.mesh.position.x; m.mesh.position.x=nx; m.solid.c.x=nx; if(P.standingOn===m.solid) p.x+=dx; }
  for(const l of HZ.lifts){ const ny=l.base+(l.y1-l.y0)*(.5-.5*Math.cos(t*l.spd+l.phase)), dy=ny-l.mesh.position.y; l.mesh.position.y=ny; l.solid.c.y=ny; l.top=ny+TH/2; if(P.standingOn===l.solid) p.y+=dy; }
  // rolling logs (visual spin)
  for(const l of HZ.logs) l.all.forEach(c=>c.rotation.y-=dt*l.push*1.6);
  // fire jets
  for(const f of HZ.fire){ const u=((t+f.phase)%FJ.period+FJ.period)%FJ.period; const on=u<FJ.on, warn=u>FJ.period-FJ.warn;
    f.on=on; const h=f.h; if(!h.rrFire) fireArt(f);
    if(h.rrFire){ h.flame.visible=on; h.mixer&&h.mixer.update(dt); h.pmixer&&h.pmixer.update(dt); if(h.p0==null) h.p0=h.pilot.scale.x; h.pilot.scale.setScalar(h.p0*(warn?2.2:1)); h.light.intensity=on?3.2:warn?1.2:.4; }
    else { f.fl.visible=on||warn; f.fl.scale.y=on?1:.12+Math.random()*.06; f.fl.position.y=f.top+(on?1.7:.2); }
    if(on&&!P.dead&&aabbHit(f.x,f.top,f.top+3.4,(f.lane[0]+f.lane[1])/2,.5,(f.lane[1]-f.lane[0])/2-.2)){ const d=Math.sign(p.x-f.x)||-1; P.hurt({x:d,z:0}); } }
  // sluice gates: open 1.3 s of every 3.2 s (the hatch rattles and a trickle grows .7 s before); the torrent shoves Rumble out toward the front edge
  for(const s of HZ.sluices){ const u=((t+s.phase)%SL.period+SL.period)%SL.period, on=u<SL.on, warn=u>SL.period-SL.warn; s.on=on; s.u=u;
    const k=on?Math.min(1,u/.12):0; s.sheets.forEach(m=>{ m.visible=k>.01; m.scale.x=1; }); s.sheets[0].material.opacity=k; s.sheets[1].material.opacity=k; s.sheets[2].material.opacity=.8*k;
    s.hatch.position.y=s.hy+(on?1.35:warn?Math.sin(t*55)*.05+.08:0); s.drip.visible=warn||on; s.drip.scale.x=warn?.6+.4*((u-(SL.period-SL.warn))/SL.warn):1;
    if(on&&window.Particles&&Math.random()<dt*22) Particles.spawn(s.x+(Math.random()-.5)*2.4,s.top+.25,s.lane[1]-1.2+Math.random()*.8,0xffffff,1,{spd:3.4,size:.36,life:.6,grav:-6});
    if(on&&!P.dead&&Math.abs(p.x-s.x)<1.2&&p.z>s.lane[0]-.3&&p.z<s.lane[1]+.4&&p.y<s.top+4.2&&p.y>s.top-1.5){ P.vel.z=Math.max(P.vel.z,9.5); if(P.vel.y>2) P.vel.y=2; if(!s.hitT||t-s.hitT>.4){ s.hitT=t; try{ Audio2.noise(.25,.3,700); Game.camShake(.12); }catch(_){} } } }
  // shield guards: they patrol and shove; jump on their heads to knock them out
  for(const g of HZ.guards){ if(g.dead){ g.g.visible=false; continue; } g.cool=Math.max(0,g.cool-dt);
    g.x+=g.dir*g.spd*dt; if(g.x>g.b){ g.x=g.b; g.dir=-1; } if(g.x<g.a){ g.x=g.a; g.dir=1; }
    g.g.position.set(g.x,g.top,g.z); g.g.rotation.y=g.dir>0?0:Math.PI; g.g.visible=true; if(g.model&&g.model.userData.extra){ try{ g.model.userData.extra(g.e,dt,t); }catch(_){} }
    if(P.dead) continue; const dx=p.x-g.x, dz=p.z-g.z;
    if(Math.abs(dx)<1.0&&Math.abs(dz)<1.0&&p.y<g.top+2.0&&p.y+1.6>g.top){
      if(P.vel.y<0&&p.y>g.top+1.25){ g.dead=true; P.vel.y=11.5; P.grounded=false; try{ Audio2.bounce(); Particles.spawn(g.x,g.top+1.4,g.z,0xffe080,14,{spd:5}); Game.camShake(.15); }catch(_){} }
      else if(g.cool<=0){ g.cool=.45; const s=Math.sign(dx)||g.dir; P.vel.x=s*15; P.vel.y=Math.max(P.vel.y,5.5); P.grounded=false; try{ Audio2.noise(.12,.25,900); Game.camShake(.2); }catch(_){} } } }
  // bats: swoop up and down over a gap; touching one hurts, landing on one bounces
  for(const b of HZ.birds){ if(b.dead>0){ b.dead-=dt; b.g.visible=false; if(b.dead>0) continue; } b.g.visible=true;
    const s=Math.sin(t*b.spd+b.phase); const by=b.axis==='y'?b.y+s*b.amp:b.y, bx=b.axis==='x'?b.x+s*b.amp:b.x; b.g.position.set(bx,by,b.z);
    const fl=Math.sin(t*14)*.5; b.wl.rotation.x=fl; b.wr.rotation.x=-fl; b.cy=by; b.cx=bx; if(b.model&&b.model.userData.extra){ try{ b.model.userData.extra(b.e,dt,t); }catch(_){} }
    if(P.dead) continue; const dx=p.x-bx, dz=p.z-b.z, dy=(p.y+.8)-by;
    if(Math.abs(dx)<1.0&&Math.abs(dz)<1.3&&Math.abs(dy)<1.1){
      if(P.vel.y<0&&p.y>by-.1){ b.dead=3; P.vel.y=11.5; try{ Audio2.bounce(); Particles.spawn(bx,by,b.z,0x8090a0,12,{spd:4}); }catch(_){} }
      else P.hurt({x:Math.sign(dx)||1,z:0}); } }
  // a long fall = back to the checkpoint (the climb has no floor below the upper tiers)
  if(P.grounded&&P.standingOn&&(P.standingOn.gb||P.standingOn.kind)) GB.lastY=p.y;
  if(!GB.dying&&!P.dead&&!P.grounded&&p.y<GB.lastY-7.8){ GB.dying=true; Game.fallDeath(); }
}
function solidOut(s){ const i=World.solids.indexOf(s); if(i>=0) World.solids.splice(i,1); if(Player.standingOn===s){ Player.standingOn=null; Player.grounded=false; } }
function solidIn(s){ if(World.solids.indexOf(s)<0) World.solids.push(s); }
function crumbleReset(c){ c.st=0; c.t=0; c.vy=0; c.mesh.position.copy(c.home); solidIn(c.solid); }
function hazReset(){ HZ.crumble.forEach(crumbleReset); HZ.guards.forEach(g=>{ g.dead=false; g.x=(g.a+g.b)/2; g.dir=1; g.cool=0; }); HZ.birds.forEach(b=>b.dead=0); }
GB.fireOn=i=>HZ.fire[i].on;
GB.fireSafe=(i,need)=>{ const f=HZ.fire[i], u=((GB.t+f.phase)%FJ.period+FJ.period)%FJ.period; return u>=FJ.on&&FJ.period-u>need; };
GB.retractSafe=(i,need)=>{ const r=HZ.retract[i]; return r.out&&r.u<2.6-need; };
GB.sluiceSafe=(i,need)=>{ const s=HZ.sluices[i], u=((GB.t+s.phase)%SL.period+SL.period)%SL.period; return u>=SL.on&&SL.period-u>need; };
GB.liftTop=i=>{ const l=HZ.lifts[i]; return l.mesh.position.y+TH/2; };

// ---------------- sections + cameras (one yaw: always looking north at the cliff) ----------------
const SIDE=(lead,o)=>Object.assign({th:0,r:13.5,h:3.6,ahead:0,lookH:2.0,lead},o||{});
const RIG={
  start: {th:0,r:8,h:3.4,ahead:10,lookH:4.2,lead:0},
  t1: SIDE(-5), t2: SIDE(5), t3: SIDE(-5), up: SIDE(-5,{lookH:2.6}), tower: SIDE(-1,{h:4.6,lookH:3.4,r:14.5}), t4: SIDE(5),
  t5: SIDE(5,{lookH:2.4}), t6: SIDE(-5), final: SIDE(-5), bridge: SIDE(6.5,{r:14.5}),
};
const HINT={ start:'1-3 Waterfall Chase — climb the cliff fortress to the gate at the very top!',
  t1:'Wet stones are slippery. Pale planks crumble!', t2:'Guards shove you — jump on their heads. Time the fire jets and the sliding ledges.',
  t3:'Up ahead: the walkway is safe, the ledges behind hide a golden apple (double jump).', tower:'The routes rejoin — climb the tower!',
  t4:'The rampart — fire jets, a guard and a bat. Keep climbing!', t5:'Ride the stone lifts up the falls — mind the bat!',
  t6:'Sluice gates! Wait for the water to stop — the torrent knocks you off the edge.', final:'Fire walk and a bat — then the long rope bridge!', bridge:'The old bridge is falling apart — run!' };
function regionOf(p){ const y=p.y, x=p.x, z=p.z;
  if(z>-30&&y<1.5) return 'start';
  if(y<8.4) return 't1'; if(y<15.6) return 't2'; if(y<23.6) return 't3';
  if(y<32.6) return x<-33.5?'tower':'up';
  if(y<35.9) return x>3.5?'t5':'t4';
  if(y<45.6) return (z>-53.5&&x<31.5&&y<43)?'t5':'t6';
  return y>53?'bridge':'final'; }
GB.regionOf=regionOf;
const cam={ th:0,r:7.5,h:2.4,ahead:10,lookH:3,lead:0, ax:0,ay:0,az:0, init:false };
function snapCam(){ const p=Player.pos, r=RIG[GB.zone||'start']; Object.assign(cam,{th:r.th,r:r.r,h:r.h,ahead:r.ahead,lookH:r.lookH,lead:r.lead,ax:p.x,ay:p.y,az:p.z,init:true}); }
function camUpdate(dt){ const p=Player.pos;
  if(GB.debugCam){ camera.position.copy(GB.debugCam.pos); camera.lookAt(GB.debugCam.look); return; }
  const want=regionOf(p); if(want!==GB.zone&&(Player.grounded||!GB.zone)){ GB.zone=want; if(!GB.told[want]&&HINT[want]){ GB.told[want]=1; try{ Game.hint(HINT[want]); }catch(_){} } }
  if(!cam.init) snapCam();
  const R=RIG[GB.zone], k=1-Math.exp(-dt*2.2), kp=1-Math.exp(-dt*2.0);
  cam.th+=(R.th-cam.th)*k; ['r','h','ahead','lookH','lead'].forEach(n=>cam[n]+=(R[n]-cam[n])*kp);
  cam.ax+=(p.x-cam.ax)*(1-Math.exp(-dt*9)); cam.az+=(p.z-cam.az)*(1-Math.exp(-dt*5)); cam.ay+=(p.y-cam.ay)*(1-Math.exp(-dt*(Player.grounded?5:2.2)));
  if(p.y<cam.ay-3) cam.ay=p.y+3; if(p.y>cam.ay+3.5) cam.ay=p.y-3.5;
  const fx=Math.sin(cam.th), fz=-Math.cos(cam.th), rx=Math.cos(cam.th), rz=Math.sin(cam.th);
  let px=cam.ax-fx*cam.r+rx*cam.lead, py=cam.ay+cam.h, pz=cam.az-fz*cam.r+rz*cam.lead;
  if(GB.zone!=='start'){ px=Math.max(-55,Math.min(43,px)); pz=Math.max(pz,-41); }   // stay inside the bowl in front of the cliff
  camera.position.set(px,py,pz);
  if(Game.shake>0){ const s=Game.shake*.45; camera.position.x+=rand(-s,s); camera.position.y+=rand(-s,s); }
  camera.lookAt(cam.ax+fx*cam.ahead+rx*cam.lead, cam.ay+cam.lookH, cam.az+fz*cam.ahead+rz*cam.lead);
  GB.camTh=cam.th; }

// camera-relative stick with a latch (the yaw never changes in this level, so this is a straight mapping in practice)
const IN={ th:null, v:null };
function mapInput(v){ const mag=Math.hypot(v.x,v.z); const th=GB.camTh!=null?GB.camTh:0;
  if(mag<.15){ IN.th=th; IN.v=null; return {x:0,z:0}; }
  if(!IN.v||IN.th==null||(v.x*IN.v.x+v.z*IN.v.z)/(mag*Math.hypot(IN.v.x,IN.v.z))<.85){ IN.th=th; IN.v={x:v.x,z:v.z}; }
  const t=IN.th, fx=Math.sin(t), fz=-Math.cos(t), rx=Math.cos(t), rz=Math.sin(t);
  return {x:rx*v.x+fx*(-v.z), z:rz*v.x+fz*(-v.z)}; }
GB.mapInput=mapInput; GB.IN=IN;

// ---------------- the summit bridge ----------------
const BR={ front:null, speed:6.2, delay:.7, t:0 };
GB.BR=BR;
function onBridge(){ const p=Player.pos, B=L.bridge; return p.x>B.x0+.5&&p.x<B.x1&&p.z>B.z0-1&&p.z<B.z1+1&&p.y>B.top-.6; }
function bridgeTick(dt){ const B=L.bridge;
  if(!GB.armed&&onBridge()&&Player.grounded){ GB.armed=true; BR.t=0; BR.front=B.x0-.5; try{ Game.camShake(.25); }catch(_){} }
  if(GB.armed){ BR.t+=dt; if(BR.t>BR.delay) BR.front+=BR.speed*dt;
    for(const b of GB.boards){
      if(b.state===0&&BR.front>b.x0-1.4){ b.state=1; b.t=0; b.v.material=b.hot||MK.woodHot; }
      if(b.state===1){ b.t+=dt; b.m.position.y=b.home.y+Math.sin(b.t*60)*.03; if(BR.front>b.x1){ b.state=2; b.vy=0; solidOut(b.s); } }
      if(b.state===2){ b.vy-=30*dt; b.m.position.y+=b.vy*dt; b.m.rotation.z+=dt*2*(b.x0%2?1:-1); if(b.m.position.y<-5){ b.state=3; b.m.visible=false; } } } } }
function bridgeReset(){ GB.armed=false; BR.front=null; BR.t=0; for(const b of GB.boards){ b.state=0; b.t=0; b.vy=0; b.m.visible=true; b.m.position.copy(b.home); b.m.rotation.set(0,0,0); b.v.material=b.cold||MK.wood; solidIn(b.s); } }
GB.bridgeReset=bridgeReset;

// ---------------- finish: only on the exit shelf at the top ----------------
GB.atExit=()=>{ const p=Player.pos; return p.x>L.exit.x0+1.5&&p.y>L.exit.top-1&&p.z>-58&&p.z<-49; };
const _ab=window.RR_arenaBlocks; window.RR_arenaBlocks=function(){ if(GB.on) return !GB.atExit(); return _ab?_ab():false; };

// ---------------- hooks ----------------
function isGB(idx){ const L0=(typeof LEVELS!=='undefined'&&LEVELS[idx!=null?idx:Game.levelIdx])||null; return !!(L0&&L0.graybox); }
GB.build=function(Lv){ GB.on=true; GB.zone=null; GB.told={}; GB.armed=false; GB.dying=false; GB.solids=new Set(); GB.meshes=[]; GB.t=0; GB.lastY=0; cam.init=false; IN.th=null; IN.v=null;
  const before=new Set(World.root.children); World.sideLimit=1e4; World.length=200;
  buildLayout(); addGoalAt(-L.goal.z,L.exit.top);
  Game.hintQueue=[];
  GB.keep=new Set(World.root.children.filter(c=>!before.has(c))); };
const _bl=buildLevel; buildLevel=function(idx){ if(GB.hidden){ GB.hidden.forEach(([o,v])=>o.visible=v); GB.hidden=null; } GB.on=isGB(idx); const r=_bl.apply(this,arguments); if(!GB.on) return r;
  try{ const keep=GB.keep; if(World.goal&&World.goal.mesh){ keep.add(World.goal.mesh); World.goal.mesh.position.set(L.goal.x,L.exit.top,L.goal.z); World.goal.z=L.goal.z; }
    (World.crates||[]).forEach(c=>c.mesh&&keep.add(c.mesh)); (World.collectibles||[]).forEach(c=>c.mesh&&keep.add(c.mesh));
    GB.removed=[]; World.root.children.slice().forEach(ch=>{ if(!keep.has(ch)&&!(ch.isInstancedMesh&&ch.userData.rr44&&!ch.userData.rr45)){ GB.removed.push(ch); World.root.remove(ch); } });
    World.solids=World.solids.filter(s=>s.gb||(World.crates||[]).some(c=>c.solid===s));
    ['decos','bgAnims','hazards','enemies','movers','triggers','killZones','bonusZones'].forEach(k=>{ if(Array.isArray(World[k])) World[k]=World[k].filter(o=>{ const m=o&&(o.mesh||o.m||o.g||o.group); return m&&keep.has(m); }); });
    World.chase=null; World.sideLimit=1e4;
  }catch(e){ console.warn('[GB13] cleanup',e); }
  return r; };
// the corridor clean-up passes (trimming, pillars under floating platforms, auto design) must not touch a hand-placed level
if(window.RR44&&RR44.fixLevel){ const _fx=RR44.fixLevel; RR44.fixLevel=function(idx){ if(isGB(idx)) return; return _fx.apply(this,arguments); }; }
if(window.RR44&&RR44.levelDesign){ const _ld=RR44.levelDesign; RR44.levelDesign=function(idx){ if(isGB(idx)) return; return _ld.apply(this,arguments); }; }
const _sf=startFlyover; startFlyover=function(sp){ if(GB.on) return; return _sf.apply(this,arguments); };
const _ll=lateralLimit; lateralLimit=function(z){ return GB.on?1e4:_ll(z); };
const _hs=hasSupportAt; hasSupportAt=function(x,z,y){ return GB.on?true:_hs(x,z,y); };
const _iv=Input.vector; Input.vector=function(){ const v=_iv.call(Input); if(!GB.on||typeof Game==='undefined'||Game.state!=='play') return v; return mapInput(v); };
const _up=updatePlayer; updatePlayer=function(dt){ if(!GB.on) return _up.apply(this,arguments);
  // the corridor damps sideways speed whenever no left/right KEY is held; with the stick and a level that runs east-west that would cripple movement
  const l=Input.left, r=Input.right; if(l===false&&r===false){ Input.left=null; Input.right=null; }
  // wet stones: little grip
  const sl=Player.grounded&&Player.standingOn&&Player.standingOn.slick; let sa,sf; if(sl){ sa=TUNE.accel; sf=TUNE.friction; TUNE.accel=26; TUNE.friction=1.6; }
  try{ return _up.apply(this,arguments); } finally { if(Input.left===null) Input.left=l; if(Input.right===null) Input.right=r; if(sl){ TUNE.accel=sa; TUNE.friction=sf; } } };
const _uc=updateCamera; updateCamera=function(dt){ const r=_uc.apply(this,arguments); if(GB.on&&GB.hidden) GB.hidden.forEach(([o])=>o.visible=false);
  if(GB.on&&Game.state==='play'){ try{ const d=Math.min(dt||.016,.05); hazTick(d); waterTick(d,GB.t); bridgeTick(d); camUpdate(d);
    const p=Player.pos; for(const c of GB.cps||[]){ if(c.crate&&!c.crate.broken&&Player.grounded&&Math.abs(p.y-c.top)<.6&&Math.abs(p.x-c.x)<4&&Math.abs(p.z-c.z)<5) breakCrate(c.crate,true); if(c.crate&&c.crate.broken&&!c.hit){ c.hit=true; GB.cpCur=c; } } }catch(e){ console.warn('[GB13]',e); } } return r; };
const _rs=Game.respawn; Game.respawn=function(){ const r=_rs.apply(this,arguments); if(GB.on){ try{ const c=GB.cpCur; if(c){ Player.pos.set(c.x,c.top+.05,c.z); Player.vel.set(0,0,0); } bridgeReset(); hazReset(); GB.dying=false; GB.lastY=-1e9; GB.zone=regionOf(Player.pos); cam.init=false; IN.th=null; IN.v=null; }catch(e){ console.warn('[GB13] respawn',e); } } return r; };
})();
