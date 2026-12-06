// 5-2 Minecart Ravine — signature: RAIL CARTS (platforms running on long mine tracks) and cage lifts.
// Shape: a side-scroller heading east: down into the crystal ravine on carts and ledges, along the stream at the bottom
// (one short north bend), then up and out on cage lifts and high rails.
// intro: one cart across a gap on the rim / develop: carts dropping into the ravine, a cart-to-cart change mid-ride /
// twist: long high rails between cage lifts / conclude: the last lift to the mine office on the far rim.
// Secondary: crumbling planks (light).
LVX.level('5-2',{name:'5-2 Minecart Ravine',sub:'Ride the rails down and out',theme:'crystal',sky:['#202848','#5a6aa8'],fog:0x2a3050,fogN:40,fogF:150,amb:.55},{
  theme:'crystal', mood:{top:0x0a1028,hor:0x3a5aa0,sun:0x9ab8ff,fog:0x22305a,light:.85,tint:0x9ab8ff,stars:1}, hint:'5-2 Minecart Ravine — hop on the carts and ride the rails. Jump off at the far end of the track!',
  build(B){
    const LV=window.LVX, GL=0x80e8ff, TR=[];               // TR: track pieces [x0,x1,y0,y1,z0,z1,material]
    const box=(x0,x1,y0,y1,z0,z1,m)=>TR.push([x0,x1,y0,y1,z0,z1,m]);
    // a cart on a rail: amp = metres each way from its home; the rail runs the whole travel, on trestles down into the dark
    const cart=(o)=>{ const amp=o.amp||3, len=o.len||4; B.mover(len,Object.assign({gap:amp+.4,w:4,glow:GL,spd:1.05},o,{amp}));
      const r=B.last.r, top=B.last.top, ax=LV.DIRS[B.c.dir].ax, y=top-1.25;
      if(ax==='x'){ const x0=r.x0-amp-.3, x1=r.x1+amp+.3, zc=(r.z0+r.z1)/2; box(x0,x1,y-.14,y,zc-1.3,zc-1.1,0); box(x0,x1,y-.14,y,zc+1.1,zc+1.3,0);
        for(let x=x0+.4;x<x1;x+=1.15) box(x-.18,x+.18,y-.3,y-.14,zc-1.7,zc+1.7,1);
        for(let x=x0+.6;x<x1;x+=4.2){ box(x-.18,x+.18,y-14,y-.3,zc-1.5,zc-1.2,1); box(x-.18,x+.18,y-14,y-.3,zc+1.2,zc+1.5,1); } }
      else { const z0=r.z0-amp-.3, z1=r.z1+amp+.3, xc=(r.x0+r.x1)/2; box(xc-1.3,xc-1.1,y-.14,y,z0,z1,0); box(xc+1.1,xc+1.3,y-.14,y,z0,z1,0);
        for(let z=z0+.4;z<z1;z+=1.15) box(xc-1.7,xc+1.7,y-.3,y-.14,z-.18,z+.18,1);
        for(let z=z0+.6;z<z1;z+=4.2){ box(xc-1.5,xc-1.2,y-14,y-.3,z-.18,z+.18,1); box(xc+1.2,xc+1.5,y-14,y-.3,z-.18,z+.18,1); } }
      return B; };
    // a cage lift: guide posts and a head beam on the back side (nothing between the camera and the cage)
    const lift=(o)=>{ B.lift(o.len||3.5,Object.assign({w:3.5,glow:GL,spd:1.2},o)); const r=B.last.r, top=B.last.top;
      [[r.x0-.25,r.z0-.25],[r.x1+.25,r.z0-.25]].forEach(([x,z])=>box(x-.14,x+.14,top-o.rise-8,top+2.6,z-.14,z+.14,0));
      box(r.x0-.4,r.x1+.4,top+2.6,top+2.9,r.z0-.4,r.z0-.1,1); return B; };

    // ---- A: the mine yard on the rim (y 12) and the first cart
    B.start(0,12,-2,'E',{w:6});
    B.plat(12,{kind:'ground',w:7}).apples(4).crate('basic',-5).crate('basic',-3.5);
    cart({amp:3});                                                                            // first cart: one short ride
    B.plat(7,{gap:3.4,kind:'ledge',w:5}).apples(2); B.walker(-2.6,-.8,{model:'crab',spd:1.2});
    B.plat(6,{gap:2.4,dy:-2.4,kind:'ledge',w:5}).apples(2);
    cart({amp:3,dy:-1.6,phase:1});                                                            // a cart that takes you down
    B.plat(10,{gap:3.4,dy:-1.6,kind:'pad',w:7}).apples(2); B.cp(-3);                                                          // CP1 (y 6.4)
    // ---- B: into the ravine: a plank, then two carts in a row (change carts at the far end)
    B.crumble(3,{gap:2.4,dy:-1.2,w:4});
    B.plat(5,{gap:2.4,dy:-1.2,kind:'ledge',w:5}).apples(2);
    cart({amp:3.2,dy:-.8,phase:0});
    cart({amp:3.2,dy:-.8,phase:Math.PI,gap:6.8});                                             // opposite stroke: they meet at the change
    B.plat(6,{gap:3.6,dy:-.8,kind:'ledge',w:5}).apples(2);
    B.bat(1.4,2.4,{model:'bat',wait:true,spd:1.6});
    B.plat(10,{gap:2.6,kind:'pad',w:8}).apples(2).crate('mystery',-5,{off:-2}); B.cp(-3);                           // CP2 (y 1.6, the ravine floor)
    // ---- C: along the stream at the bottom: a short north bend with a cart up the gully
    B.turn('N',{gap:2.2,size:8});
    B.plat(7,{kind:'stone',w:5}).apples(2); B.walker(-3,-.8,{model:'crab',spd:1.3});
    cart({amp:3,dy:.4,phase:.5});
    B.plat(8,{gap:3.4,dy:.4,kind:'pad',w:8}).apples(2); B.cp(-3);                                                          // CP3 (y 2.4)
    B.turn('E',{gap:2.2,size:8});
    // optional: a siding off the bend with the golden apple (a cart into a crystal niche)
    B.branch(B=>{ B.dir('N'); B.c.lat=0; B.c.x-=2; B.c.z-=4; B.plat(3,{gap:2.6,dy:1.2,kind:'stone',w:3,apples:false}); B.plat(3,{gap:2.6,dy:1.2,kind:'crystal',w:3,apples:false}); B.relic(-1.5); B.apples(2,{h:.5}); });
    // ---- D: up and out: cage lifts and a long high rail (the twist)
    B.bat(1.3,2.4,{model:'jelly',wait:true,spd:1.6});
    B.plat(5,{gap:2.6,kind:'ledge',w:5});
    lift({gap:2.4,rise:4});
    B.plat(5,{gap:1.2,kind:'ledge',w:5}).apples(2);
    cart({amp:4.5,spd:.95,phase:2});                                                           // long high rail
    B.plat(5,{gap:4.9,kind:'ledge',w:5});
    lift({gap:2.4,rise:4,phase:1.5});
    B.plat(9,{gap:1.2,kind:'pad',w:7}).apples(2); B.cp(-3);                                                                 // CP4 (y 10.4)
    B.crumble(3,{gap:2.4,dy:.4,w:4});
    B.plat(5,{gap:2.4,dy:.4,kind:'ledge',w:5});
    cart({amp:4,spd:1,phase:0,dy:.4});
    B.plat(5,{gap:4.4,dy:.4,kind:'ledge',w:5}).apples(2);
    // ---- E: the last lift to the mine office on the far rim
    lift({gap:2.4,rise:4.4,phase:3});
    B.plat(14,{gap:1.2,kind:'pad',w:10}).apples(5); B.goal(-6);
    // ---- track art (instanced: rails/posts = iron, sleepers/frames = timber)
    const mats=[LV.mat(0x2a2e36,{vertexColors:false,roughness:.6,metalness:.1}),LV.mat(0x3e2818,{vertexColors:false,roughness:.9})], G=new THREE.BoxGeometry(1,1,1), M=new THREE.Matrix4(), Q=new THREE.Quaternion();
    [0,1].forEach(k=>{ const L=TR.filter(t=>t[6]===k); if(!L.length) return; const im=new THREE.InstancedMesh(G,mats[k],L.length);
      L.forEach((t,i)=>{ M.compose(new THREE.Vector3((t[0]+t[1])/2,(t[2]+t[3])/2,(t[4]+t[5])/2),Q,new THREE.Vector3(t[1]-t[0],t[3]-t[2],t[5]-t[4])); im.setMatrixAt(i,M); });
      im.frustumCulled=false; im.receiveShadow=true; LV.reg(im); });
  },
});
