// 5-1 Glowcap Cavern — signature: DARKNESS. A cave lit only by the lantern and glowing crystals; the deeper you go the darker it gets.
// Shape: a winding cave seen from behind (mostly north, two short side bends) with a two-route hub in the middle:
// left = steady stepping stones, right = glowcap climb over crumbling crystal (harder, golden apple); both rejoin.
// intro: the lit cave mouth and a first glowcap / develop: a dim side gallery, glowcaps up the shelves, bats / twist: the blackout
// gallery — the lantern shrinks and only the crystal veins on the ledge edges show the way / conclude: up a glowcap into the light.
// Secondary: glowcaps (springs).
LVX.level('5-1',{name:'5-1 Glowcap Cavern',sub:'Follow the glow',theme:'crystal',sky:['#1a1e3a','#3a4a7a'],fog:0x1a1e34,fogN:30,fogF:120,amb:.45},{
  theme:'crystal', dark:true, hint:'5-1 Glowcap Cavern — it gets dark down here. Follow the glowing crystals, and bounce on the glowcaps!',
  build(B){
    const LV=window.LVX, LIT=LV.lit51={}, VEIN=new Set();
    const light=(lamp,amb)=>{ LIT[B.seg]={lamp,amb}; };      // lantern reach + cave light for the current stretch (by camera segment)
    // ---- A: the cave mouth (north): still some daylight, a first glowcap on safe ground
    B.start(0,0,-2,'N',{w:6}); light(24,1.9);
    B.plat(14,{kind:'ground',w:8}).apples(4); B.walker(-4,-1,{model:'crab',spd:1.2});
    B.plat(6,{gap:2.4,dy:.6,kind:'crystal',w:5}).apples(2);
    B.plat(8,{gap:2.4,dy:.6,kind:'ledge',w:6}); B.spring(-1.5,{pow:19});                                     // first glowcap
    B.plat(6,{gap:1,dy:4.4,kind:'ledge',w:6}).crate('basic',-2,{off:-1.8}).crate('basic',-2,{off:1.8});
    B.plat(10,{gap:2.4,kind:'pad',w:8}).apples(2); B.cp(-3);                                                   // CP1
    // ---- B: east through the dim gallery: glowcaps up the crystal shelves, a bat over the gap
    B.turn('E',{gap:2.2,dy:.4,size:8}); light(20,1);
    B.plat(7,{kind:'ledge',w:5}); B.spring(-1.5,{pow:19});
    B.plat(6,{gap:1,dy:4.4,kind:'crystal',w:5}).apples(2);
    B.bat(1.4,2.4,{model:'bat',wait:true,spd:1.6});
    B.plat(8,{gap:2.6,dy:.4,kind:'ledge',w:5});
    B.plat(5,{gap:2.6,kind:'ledge',w:5}); B.spring(-1.5,{pow:19});
    B.plat(10,{gap:1,dy:4.4,kind:'pad',w:8}).apples(2).crate('mystery',-5,{off:-2}); B.cp(-3);               // CP2
    // ---- C: the hub (north): two routes through the crystal hall, they meet again at the far pad
    B.turn('N',{gap:2.2,size:8}); light(19,.85);
    B.plat(8,{gap:2.4,dy:.4,kind:'pad',w:16}).apples(1);
    // right route (harder): a glowcap up to crumbling crystal shelves, the golden apple, then a drop onto the far pad
    B.branch(B=>{ B.c.lat=4.5; B.spring(-1.6,{pow:19});
      B.plat(4,{gap:1,dy:4.4,kind:'crystal',w:3,off:4.5,apples:false}).apples(2,{off:4.5});
      B.crumble(3,{gap:2.4,w:3,off:4.5,apples:false});
      B.plat(3,{gap:2.4,dy:.4,kind:'crystal',w:3,off:4.5,apples:false}); B.relic(-1.5,{off:4.5});
      B.crumble(3,{gap:2.4,w:3,off:4.5,apples:false});
      B.plat(3,{gap:2.4,kind:'crystal',w:3,off:4.5,apples:false}).apples(1,{off:4.5}); });
    // left route (steady): stepping stones and a bat
    B.plat(5,{gap:2.4,dy:.4,kind:'stone',w:4,off:-4});
    B.plat(8,{gap:2.4,kind:'ledge',w:4,off:-4});
    B.bat(1.4,2.4,{model:'bat',wait:true,spd:1.6});
    B.plat(4,{gap:2.6,dy:.4,kind:'stone',w:4,off:-4}).apples(2);
    B.plat(4,{gap:2.6,dy:.4,kind:'stone',w:4,off:-4});
    B.plat(10,{gap:2.6,dy:.4,kind:'pad',w:16}).apples(2); B.cp(-3);                                          // CP3 (both routes land here)
    // ---- D: the blackout gallery (west, then north): the lantern shrinks, crystal veins mark every edge
    B.turn('W',{gap:2.2,size:7}); light(11,.32); VEIN.add(B.seg);
    B.plat(6,{kind:'ledge',w:5});
    B.crumble(3,{gap:2.4,w:4});
    B.plat(6,{gap:2.4,dy:.4,kind:'ledge',w:5});
    B.plat(8,{gap:2.6,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                            // CP4
    B.turn('N',{gap:2.2,size:7}); light(10,.28); VEIN.add(B.seg);
    B.plat(5,{kind:'stone',w:4}).apples(2);
    B.plat(4,{gap:2.6,dy:.4,kind:'stone',w:3.5,off:1.6});
    B.bat(1.4,2.4,{model:'jelly',wait:true,spd:1.6});
    B.plat(4,{gap:2.6,dy:.4,kind:'stone',w:3.5,off:-1.6}).apples(1);
    B.plat(4,{gap:2.6,dy:.4,kind:'stone',w:3.5,off:1.4});
    B.plat(7,{gap:2.6,dy:.4,kind:'ledge',w:5}); B.spring(-1.5,{pow:19});
    // ---- E: up the last glowcap into the light of the far cave mouth
    B.dir('N'); light(24,2.1);
    B.plat(9,{gap:1,dy:4.4,kind:'pad',w:8}).apples(2); B.cp(-3);                                             // CP5
    B.plat(6,{gap:2.4,dy:.4,kind:'crystal',w:5}).apples(2);
    B.plat(14,{gap:2.4,dy:.4,kind:'pad',w:10}).apples(5); B.goal(-6);
    LIT.def={lamp:20,amb:1};
    // ---- glow: crystal veins on every edge of the blackout ledges + small crystal clusters on ledge corners everywhere
    const G=new THREE.BoxGeometry(1,1,1), C=new THREE.ConeGeometry(.2,1,5); C.translate(0,.5,0);
    const gm=c=>{ const m=new THREE.MeshBasicMaterial({color:c}); m.userData.rr44=true; return m; };
    const strips=[], cones={0x7af0ff:[],0xff8ae0:[],0xb9a0ff:[]}, M=new THREE.Matrix4(), Q=new THREE.Quaternion(), E=new THREE.Euler();
    const plats=LV.pieces.filter(p=>p.t==='plat');
    plats.forEach((p,i)=>{ const y=p.top-.07, o=.12, W=p.x1-p.x0, D=p.z1-p.z0;
      if(VEIN.has(p.seg)&&!p.branch){ strips.push([(p.x0+p.x1)/2,y,p.z1+o,W+o*2,.05,.06],[(p.x0+p.x1)/2,y,p.z0-o,W+o*2,.05,.06],[p.x0-o,y,(p.z0+p.z1)/2,.06,.05,D],[p.x1+o,y,(p.z0+p.z1)/2,.06,.05,D]); }
      const keys=Object.keys(cones); [[p.x0+.35,p.z0+.35],[p.x1-.35,p.z0+.35],[p.x0+.35,p.z1-.35],[p.x1-.35,p.z1-.35]].forEach((c,k)=>{ const h=LV.hsh(i,k,3); if(h>.45) return;
        const col=keys[Math.floor(LV.hsh(i,k,7)*3)]; for(let n=0;n<3;n++){ const s=.35+LV.hsh(i,k,n)*.6; E.set((LV.hsh(n,i,k)-.5)*.7,LV.hsh(k,n,i)*6,(LV.hsh(i,n,k)-.5)*.7); Q.setFromEuler(E);
          M.compose(new THREE.Vector3(c[0]+(LV.hsh(n,k,i)-.5)*.4,p.top-.05,c[1]+(LV.hsh(k,i,n)-.5)*.4),Q,new THREE.Vector3(s*.9,s*1.6,s*.9)); cones[col].push(M.clone()); } }); });
    if(strips.length){ const im=new THREE.InstancedMesh(G,gm(0x1fb8ff),strips.length); strips.forEach((s,i)=>{ M.compose(new THREE.Vector3(s[0],s[1],s[2]),new THREE.Quaternion(),new THREE.Vector3(s[3],s[4],s[5])); im.setMatrixAt(i,M); }); im.frustumCulled=false; LV.reg(im); }
    Object.keys(cones).forEach(c=>{ const L=cones[c]; if(!L.length) return; const im=new THREE.InstancedMesh(C,gm(+c),L.length); L.forEach((m,i)=>im.setMatrixAt(i,m)); im.frustumCulled=false; LV.reg(im); });
    LV.g51=null;
  },
});
// darkness that changes along the cave: the lantern's reach and the cave light follow the stretch the player is in (LV.lit51 by segment)
(function(){ const LV=window.LVX; const _t=LV.hzTick; LV.hzTick=function(dt){ _t(dt); if(LV.key!=='5-1'||!LV.darkLight||!LV.darkSaved||!LV.lit51) return;
  const z=LV.zone, m=(z&&LV.lit51[z.seg])||LV.lit51.def||{lamp:20,amb:1}; const s=LV.g51||(LV.g51={lamp:m.lamp,amb:m.amb}); const k=1-Math.exp(-dt*1.6);
  s.lamp+=(m.lamp-s.lamp)*k; s.amb+=(m.amb-s.amb)*k; LV.darkLight.distance=s.lamp; LV.darkLight.intensity=2.4+(20-s.lamp)*.06;
  LV.darkSaved.forEach(([l,i])=>{ l.intensity=i*(l.isAmbientLight||l.isHemisphereLight?.32:.22)*s.amb; }); }; })();
