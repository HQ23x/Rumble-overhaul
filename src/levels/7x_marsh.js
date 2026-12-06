// World 7 — Murk Marsh
// 7-1 Firefly Bog — signature: the TIDE. The bog floods and drains every 7 s: low boardwalks go under, the high hummocks
// stay dry. Shape: a long side-scroller east across the bog (two short north bends).
// intro: one boardwalk between wide hummocks / develop: lily pads (they float, but sink under you) between boardwalks /
// twist: a tiny islet between two boardwalks (wait there while the water is up), a frog on the far hummock /
// conclude: a raft and a last long boardwalk to the dry bank.
LVX.level('7-1',{name:'7-1 Firefly Bog',sub:'Cross when the tide goes out',theme:'marsh',sky:['#1e2a24','#4a5a3a'],fog:0x2a3428,fogN:30,fogF:130,amb:.5},{
  theme:'marsh', mood:{top:0x16202a,hor:0x5a6a44,sun:0xd8f0a0,fog:0x3a4634,light:.8,tint:0xd8f0b0}, hint:'7-1 Firefly Bog — the bog floods and drains. Wait on the high ground, cross the boardwalks when the water goes out!',
  build(B){
    B.tideSet({P:7,flood:2.6});
    const LO={dy:-.8,w:3.6,need:1.4};
    // ---- A: the first boardwalks (side view, east)
    B.start(0,1.2,-2,'E',{w:6});
    B.plat(12,{kind:'ground',w:7}).apples(4);
    B.tide(9,Object.assign({gap:2.2},LO)); B.apples(3);
    B.plat(7,{gap:2.2,dy:.8,kind:'ground',w:6}).apples(2);
    B.tide(10,Object.assign({gap:2.2},LO)); B.apples(3);
    B.plat(10,{gap:2.2,dy:.8,kind:'pad',w:7}); B.walker(-8,-5,{model:'frog',hop:7,spd:1.4}); B.cp(-2.5);                     // CP1
    // ---- B: lily pads float on the flood (but sink under you); a bend north
    B.tide(7,Object.assign({gap:2.2},LO));
    B.sink(2.6,{gap:2.2,dy:.6,w:2.6,hold:1.6});
    B.plat(8,{gap:2.2,dy:.2,kind:'ground',w:6}).apples(2); B.bat(1.6,2.4,{model:'bat',wait:true});
    B.turn('N',{gap:2.2,size:7});
    B.tide(9,Object.assign({gap:2.2},LO,{w:4})); B.apples(3);
    B.plat(5,{gap:2.2,dy:.8,kind:'stone',w:4});
    B.turn('E',{gap:2.2,size:8}).crate('mystery',null,{off:2.4}); B.cp(-2);                                                     // CP2
    // ---- C: the islet (twist): two boardwalks with only a small dry stone between them
    B.tide(9,Object.assign({gap:2.2},LO)); B.apples(3);
    B.plat(3.4,{gap:2.2,dy:.8,kind:'stone',w:3.4});
    B.tide(9,Object.assign({gap:2.2},LO)); B.apples(3);
    B.sink(2.6,{gap:2.2,dy:.6,w:2.6,hold:1.6});
    B.plat(10,{gap:2.2,dy:.2,kind:'pad',w:7}); B.walker(-8,-5,{model:'slug',spd:1.4}); B.cp(-2.5);                             // CP3
    // optional: a high hummock behind the pad with the golden apple
    B.branch(B=>{ B.plat(3,{gap:-8.5,dy:3.2,kind:'ledge',w:3,off:-5.5,apples:false}); B.relic(-1.5,{off:-5.5}); });
    // ---- D: north bend over the deep channel: lilies, then the boardwalk
    B.turn('N',{gap:2.2,size:7});
    B.sink(2.6,{gap:2.2,w:2.6,off:-1,hold:1.6});
    B.sink(2.6,{gap:2.2,w:2.6,off:1,hold:1.6});
    B.plat(4,{gap:2.2,kind:'stone',w:4});
    B.tide(10,Object.assign({gap:2.2},LO,{w:4})); B.apples(3);
    B.turn('E',{gap:2.2,dy:.8,size:8}); B.cp(-2);                                                                              // CP4
    // ---- E: the raft and the last long boardwalk to the bank
    B.plat(4,{kind:'stone',w:4});
    B.mover(4,{gap:2.4,amp:2.2,spd:1.0,w:3.4,glow:0xc8ff60});
    B.plat(5,{gap:2.4,kind:'ground',w:5}).apples(2);
    B.tide(14,Object.assign({gap:2.2},LO,{need:2.1})); B.apples(4);
    B.plat(14,{gap:2.2,dy:.8,kind:'ground',w:10}).apples(5); B.goal(-6);
  },
});

// 7-2 Rootmaze Hollow — signature: a real MAZE. Three junction clearings, each reached by different routes through the roots:
// junction 1 has three (west: high roots + the golden apple, middle: sliding roots, east: lily pool + rolling logs),
// junction 2 has two (low: a raft and lilies, high: toadstool bounce + crumbling roots), junction 3 two more (sliding roots / a rolling log). Toadstools are the secondary mechanic.
// Shape: hub -> fan out -> rejoin, three times -> a side-on climb to the exit.
// (dev: LVX.alt={'7-2a':'west'|'east','7-2b':'high','7-2c':'logs'} puts that route on the bot path to test it)
LVX.level('7-2',{name:'7-2 Rootmaze Hollow',sub:'Every path leads somewhere',theme:'marsh',sky:['#3a4a2a','#7a8a5a'],fog:0x5a6a44,fogN:50,fogF:170,amb:.62},{
  theme:'marsh', mood:{hor:0x9ab06a,sun:0xe0f0a0,fog:0x5a6a3a,light:.85,tint:0xd8f0a0}, hint:'7-2 Rootmaze Hollow — the roots split into different paths. Pick one: they all meet again!',
  build(B){
    const ALT=(window.LVX&&LVX.alt)||{}, pickA=ALT['7-2a']||'mid', pickB=ALT['7-2b']||'low', pickC=ALT['7-2c']||'roots';
    /* wait for a rolling log to finish its run before stepping onto its root (the bot; a player just watches it) */
    const logWait=()=>{ const H=LVX.HZ.rollers, i=H.length; B.c._nextWait=()=>{ const r=H[i]; if(!r) return true; const life=Math.abs(r.b-r.a)/r.spd, u=LVX.per(LVX.t,r.ph,r.period); return u>life&&u<life+.7; }; };
    // put the cursor on an exit edge of a clearing
    const at=(x,z,y,dir)=>{ Object.assign(B.c,{x,z,y,lat:0}); B.dir(dir); };
    // a clearing at an absolute rect, entered from the south (the route's last jump lands on it)
    const clearing=(x0,x1,z0,z1,top,o)=>{ at((x0+x1)/2,z1,B.c.y,'N'); B.plat(z1-z0,Object.assign({dy:top-B.c.y,w:x1-x0,kind:'pad',short:true,wpo:{j:1}},o||{})); return B; };
    // ---- start + the hub clearing
    B.start(0,0,-2,'N',{w:6});
    B.plat(10,{kind:'ground',w:7}).apples(3);
    B.plat(12,{gap:2.2,dy:.4,kind:'pad',w:16,short:true}).apples(3,{off:-5}).crate('mystery',-3,{off:5.5});      // hub: x -8..8, z -14.2..-26.2
    const HUB={x0:-8,x1:8,cz:-20.2,zN:-26.2,top:.4};
    const J1={x0:-8,x1:8,z0:-58,z1:-46,top:1.2}, J2={x0:-8,x1:8,z0:-99.4,z1:-87.4,top:2};
    const J3={x0:-8,x1:8,z0:-140,z1:-128,top:2.8};
    // ---- junction 1: three routes
    const R1={
      // middle: the short way, sliding roots
      mid(){ at(0,HUB.zN,HUB.top,'N');
        B.retract(3,{gap:2.4,dy:.4,phase:0});
        B.retract(3,{gap:2.4,phase:2});
        B.plat(4,{gap:2.4,kind:'root',w:4}).apples(2); B.bat(1.4,2.8,{model:'puffmoth',wait:true}); },
      // west: the long way over the high roots (golden apple), a beetle up there
      west(){ at(HUB.x0,HUB.cz,HUB.top,'W');
        B.plat(4,{gap:2.2,kind:'root',w:4}).apples(2);
        B.turn('N',{gap:2.2,size:6});
        B.plat(8,{kind:'root',w:4}); B.spring(-1.5,{pow:19});
        B.plat(14.6,{gap:1,dy:4.4,kind:'root',w:4}).apples(3); B.walker(-6,-1.5,{model:'beetle',spd:1.6}); B.relic(-10);
        B.turn('E',{gap:2.2,dy:-3.6,size:6});
        B.plat(3.6,{gap:2.4,kind:'root',w:4}); },
      // east: the lily pool and a rolling log
      east(){ at(HUB.x1,HUB.cz,HUB.top,'E');
        B.plat(4,{gap:2.2,kind:'root',w:4}).apples(2);
        B.turn('N',{gap:2.2,size:6});
        B.sink(2.8,{gap:2.2,w:2.8});
        B.sink(2.8,{gap:2.2,w:2.8,off:1});
        B.plat(3,{gap:2.2,kind:'root',w:4});
        logWait(); B.plat(6.2,{gap:2.2,kind:'root',w:4}).apples(2); B.roller(-5.6,-.8,{period:3.4,spd:5,look:'log'});
        B.turn('W',{gap:2.2,dy:.8,size:6});
        B.plat(3.6,{gap:2.4,kind:'root',w:4}); },
    };
    Object.keys(R1).forEach(k=>{ if(k!==pickA) B.branch(()=>R1[k]()); }); R1[pickA]();
    clearing(J1.x0,J1.x1,J1.z0,J1.z1,J1.top); B.c.lat=-5; B.walker(-6,-1.5,{model:'slug',spd:1.2}); B.c.lat=0; B.cp(-10.7);                            // CP1 (junction 1)
    // ---- junction 2: two routes
    const R2={
      // low: a raft and a lily
      low(){ at(3,J1.z0,J1.top,'N');
        B.plat(6,{gap:2.4,kind:'root',w:4}).apples(2);
        B.mover(4,{gap:2.4,amp:2.2,spd:1.0,w:3.5,glow:0xc8ff60});
        B.plat(5,{gap:2.4,dy:.4,kind:'root',w:4}).apples(2); B.bat(1.4,2.4,{model:'bat',wait:true});
        B.sink(2.8,{gap:2.2,w:2.8}); },
      // high: a toadstool up to the canopy roots, crumbling roots, drop down to the clearing
      high(){ at(-5,J1.z0,J1.top,'N');
        B.plat(6,{gap:2.2,kind:'root',w:4}); B.spring(-1.5,{pow:19});
        B.plat(8,{gap:1,dy:4.4,kind:'root',w:4}).apples(3);
        B.crumble(3,{gap:2.4,w:3.6});
        B.plat(4,{gap:2.4,kind:'root',w:4}).apples(1); },
    };
    Object.keys(R2).forEach(k=>{ if(k!==pickB) B.branch(()=>R2[k]()); }); R2[pickB]();
    clearing(J2.x0,J2.x1,J2.z0,J2.z1,J2.top).apples(3,{off:-5}); B.cp(-10.7);                                                     // CP2 (junction 2)
    // ---- junction 3: two routes
    const R3={
      // roots: sliding roots
      roots(){ at(3,J2.z0,J2.top,'N');
        B.plat(5,{gap:2.4,kind:'root',w:4}).apples(2);
        B.retract(3,{gap:2.4,phase:0});
        B.retract(3,{gap:2.4,dy:.4,phase:2});
        B.plat(6,{gap:2.4,dy:.4,kind:'root',w:4}).apples(2); },
      // logs: a rolling log down a long root, then two lilies
      logs(){ at(-5,J2.z0,J2.top,'N');
        logWait(); B.plat(10,{gap:2.2,kind:'root',w:4}).apples(3); B.roller(-9,-1,{period:3.4,spd:5,look:'log'});
        B.sink(2.8,{gap:2.2,dy:.4,w:2.8});
        B.sink(2.8,{gap:2.2,w:2.8});
        B.plat(3.4,{gap:2.2,dy:.4,kind:'root',w:4}); },
    };
    Object.keys(R3).forEach(k=>{ if(k!==pickC) B.branch(()=>R3[k]()); }); R3[pickC]();
    clearing(J3.x0,J3.x1,J3.z0,J3.z1,J3.top); B.c.lat=-5; B.walker(-6,-1.5,{model:'slug',spd:1.2}); B.c.lat=0; B.cp(-10.7);                            // CP3 (junction 3)
    // ---- the way out: east and up (side view), toadstools and sliding roots
    at(J3.x1,(J3.z0+J3.z1)/2-1,J3.top,'E');
    B.plat(6,{gap:2.4,kind:'root',w:4}).apples(2); B.spring(-1.5,{pow:19});
    B.plat(10,{gap:1,dy:4.4,kind:'root',w:5}).apples(3); B.cp(-3);
    B.retract(3,{gap:2.4,phase:0});
    B.retract(3,{gap:2.4,dy:.4,phase:2});
    B.plat(6,{gap:2.4,dy:.4,kind:'root',w:4}); B.spring(-1.5,{pow:19});
    B.plat(14,{gap:1,dy:4.4,kind:'ground',w:10}).apples(5); B.goal(-6);
  },
});

// 7-3 Croaker Chase — signature: ENEMY GATES. Frog clearings on wide pads: the gate on the far side only opens once every
// frog there is beaten (stomp them or spin into them). Swamp-gas geysers lift you between clearings.
// Shape: a behind-camera run north from clearing to clearing (short links). No chase.
// intro: one slow frog / develop: two frogs, a gas pop up / twist: two quicker frogs, then sinking mud /
// conclude: the Croaker court: three fast frogs, then the bank.
LVX.level('7-3',{name:'7-3 Croaker Chase',sub:'Beat the frogs to open the way',theme:'marsh',sky:['#4a5a3a','#a0a870'],fog:0x6a7a4a,fogN:50,fogF:170,amb:.64},{
  theme:'marsh', hint:'7-3 Croaker Chase — the gates only open when every frog in the clearing is beaten. Stomp or spin them!',
  build(B){
    const GAS=0xc8ff80;
    /* wait for a rolling log to finish its run before stepping onto its root (the bot; a player just watches it) */
    const logWait=()=>{ const H=LVX.HZ.rollers, i=H.length; B.c._nextWait=()=>{ const r=H[i]; if(!r) return true; const life=Math.abs(r.b-r.a)/r.spd, u=LVX.per(LVX.t,r.ph,r.period); return u>life&&u<life+.7; }; };
    const frog=(a,b,lat,o)=>{ const l=B.c.lat; B.c.lat=lat; B.walker(a,b,Object.assign({model:'frog',hop:7,spd:1.4},o||{})); B.c.lat=l; };
    // ---- A: the first clearing (one slow frog)
    B.start(0,0,-2,'N',{w:6});
    B.plat(10,{kind:'ground',w:7}).apples(4);
    B.plat(14,{gap:2.2,dy:.4,kind:'pad',w:12}).apples(2,{off:-4.5}); frog(-8,-4,0,{spd:1.2}); B.gate(-2.4,{foes:1});
    // link: lilies and a gas pop up
    B.sink(2.8,{gap:2.4,w:2.8});
    B.sink(2.8,{gap:2.2,w:2.8,off:1});
    B.plat(8,{gap:2.2,kind:'root',w:5}); B.geyser(-2.6,{period:3,pow:19,color:GAS});
    // ---- B: clearing two (two frogs)
    B.plat(14,{gap:1.2,dy:4.4,kind:'pad',w:12}); B.cp(-12); frog(-8,-4,-3); frog(-7,-3.5,3,{phase:1}); B.gate(-2.4,{foes:2});   // CP1
    B.plat(6,{gap:2.4,dy:.4,kind:'root',w:4}).apples(2);
    B.plat(5,{gap:2.4,dy:.4,kind:'root',w:4}).apples(1); B.walker(-3.5,-1,{model:'slug',spd:1.2});
    // a small clearing: one more frog
    B.plat(10,{gap:2.4,dy:.4,kind:'pad',w:10}).apples(2,{off:-3.5}); frog(-6.5,-3.5,0,{spd:1.5}); B.gate(-2.4,{foes:1});
    // ---- C: clearing three (twist): two hopping frogs and a slug, then mud that sinks under you
    B.plat(14,{gap:2.4,dy:.4,kind:'pad',w:12}); B.cp(-12); frog(-8.5,-4,-3,{spd:1.6}); frog(-8,-3.5,3,{spd:1.6}); B.walker(-6,-4,{model:'slug',spd:1.2}); B.gate(-2.4,{foes:3});   // CP2
    B.crate('mystery',-11,{off:-4.5});
    B.sink(3,{gap:2.4,w:3.2,look:'sand',color:0x5a4a2a});
    B.sink(3,{gap:2.2,w:3.2,look:'sand',color:0x5a4a2a,off:1});
    B.plat(8,{gap:2.2,kind:'root',w:5}); B.geyser(-2.6,{period:2.8,pow:19,color:GAS});
    B.plat(6,{gap:1.2,dy:4.4,kind:'root',w:5}).apples(2); B.cp(-2);                                                           // CP3
    // optional: a mossy ledge off to the west with the golden apple
    B.branch(B=>{ B.plat(3,{gap:-5,dy:2.6,kind:'ledge',w:3,off:-6,apples:false}); B.relic(-1.5,{off:-6}); });
    B.plat(5,{gap:2.4,dy:.4,kind:'root',w:4}).apples(1);
    B.sink(2.8,{gap:2.4,w:2.8});
    B.plat(8,{gap:2.2,kind:'root',w:5}).apples(2); B.walker(-5,-2,{model:'slug',spd:1.4});
    logWait(); B.plat(10,{gap:2.4,dy:.4,kind:'root',w:5}).apples(2); B.roller(-9,-1,{period:3.4,spd:5,look:'log'});
    // ---- D: the Croaker court: three fast frogs
    B.plat(16,{gap:2.4,dy:.4,kind:'pad',w:14}); B.cp(-14); frog(-10,-4,-2.6,{hop:8,spd:1.6}); frog(-9,-3.5,0,{hop:7,spd:1.6}); frog(-10,-4,2.6,{hop:8,spd:1.6}); B.gate(-2.4,{foes:3});   // CP4
    B.sink(2.8,{gap:2.4,w:2.8});
    B.plat(8,{gap:2.2,kind:'root',w:5}); B.geyser(-2.6,{period:2.8,pow:19,color:GAS});
    B.plat(14,{gap:1.2,dy:4.4,kind:'ground',w:10}).apples(5); B.goal(-6);
  },
});
