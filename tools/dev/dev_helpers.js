// Dev helpers for the overhaul (not part of the game). Load in the page:
//   eval(await (await fetch('tools/dev/dev_helpers.js')).text())
// __inv()            visible meshes still built from primitive geometry (env/backdrop shaders skipped)
// __all([keys])      run __inv over several levels
// __at(key, type, n) start a level and stand next to the n-th LV piece of that type (sink, mech, spring, belt, ...)
window.__inv=()=>{ const c={}; scene.traverse(o=>{ if(!o.isMesh||!o.visible) return; let v=true,p=o; while(p){ if(p.visible===false){v=false;break;} p=p.parent; } if(!v) return;
  const m=Array.isArray(o.material)?o.material[0]:o.material; if(m&&m.visible===false) return; const g=o.geometry&&o.geometry.type;
  if(!/Box|Cylinder|Cone|Sphere|Icosahedron|Torus|Circle|Plane|Ring|Octa|Dodeca|Tetra/.test(g)) return; if(/RR44_ENVIRONMENT|RR45_BACKDROP/.test(o.parent&&o.parent.name)) return;
  const k=g+'|'+(m&&m.type)+'|'+(m&&m.color?m.color.getHexString():'')+'|'+(o.parent&&o.parent.name||''); c[k]=(c[k]||0)+1; });
  return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(e=>e[1]+' '+e[0]).join('; '); };
window.__all=async(keys)=>{ const out=[]; for(const k of keys){ Game.start(LVX.idx(k)); await LVX.wait(3.5); LVX.dressObs(); out.push(k+': '+__inv()); } return out.join('\n'); };
window.__at=async(k,t,n,far)=>{ Game.start(LVX.idx(k)); await LVX.wait(3); const ps=LVX.pieces.filter(p=>p.t===t); const p=ps[n||0]; if(!p) return 'none '+ps.length;
  const x=p.x!=null?p.x:(p.x0+p.x1)/2, z=p.z!=null?p.z:(p.z0+p.z1)/2; let best=null,bd=1e9;
  for(const w of LVX.route){ if(typeof w.x!=='number') continue; const d=Math.hypot(w.x-x,w.z-z); if(d>(far||2.5)&&d<bd&&Math.abs(w.y-p.top)<1.5){bd=d;best=w;} }
  if(best){ Player.pos.set(best.x,best.y+.2,best.z); Player.vel.set(0,0,0); } await LVX.wait(1.2); return 'ok '+t+' at '+x.toFixed(1)+','+z.toFixed(1); };
// __look(x,y,z, tx,ty,tz) freezes the game and points the camera (HUD hidden); __resume() goes back to play
window.__look=(x,y,z,tx,ty,tz)=>{ Game.state='pause'; camera.position.set(x,y,z); camera.lookAt(tx,ty,tz); const h=document.getElementById('hud'); if(h) h.style.opacity=0; };
window.__resume=()=>{ Game.state='play'; const h=document.getElementById('hud'); if(h) h.style.opacity=1; };
window.__lookAt=async(k,t,n,dx,dy,dz)=>{ await __at(k,t,n); const p=LVX.pieces.filter(q=>q.t===t)[n||0]; const x=p.x!=null?p.x:(p.x0+p.x1)/2, z=p.z!=null?p.z:(p.z0+p.z1)/2;
  __look(x+(dx==null?-3:dx),p.top+(dy==null?3.5:dy),z+(dz==null?5:dz),x,p.top,z); await new Promise(r=>setTimeout(r,400)); return 'ok'; };
