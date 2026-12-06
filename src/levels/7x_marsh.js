// World 7 — Murk Marsh
// 7-1 Firefly Bog — signature: a DARK bog lit by lantern posts you switch on (they light the boardwalks) + lily pads.
LVX.level('7-1',{name:'7-1 Firefly Bog',sub:'Light the lanterns, cross the dark',theme:'marsh',sky:['#1e2a24','#4a5a3a'],fog:0x2a3428,fogN:30,fogF:130,amb:.5},{
  theme:'marsh', dark:true, hint:'7-1 Firefly Bog — step on the lantern plates to light the boardwalks. Lilies sink!',
  build(B){
    const AM=0xffc860;
    B.start(0,0,-2,'N',{w:6});
    B.plat(12,{kind:'ground',w:8}).apples(4);
    B.button(-2,'a',{dur:0,color:AM});
    B.timed(8,'a',{gap:2.2,w:3.5,glow:AM}); B.apples(3);
    B.plat(10,{gap:2.2,dy:.4,kind:'pad',w:8}); B.walker(-8,-2,{model:'frog',hop:7,spd:1.6}); B.cp(-3);                       // CP1
    B.turn('E',{gap:2.2,size:8});
    B.sink(2.6,{gap:2.2,w:2.6});
    B.sink(2.6,{gap:2.2,w:2.6});
    B.plat(6,{gap:2.2,dy:.4,kind:'deck',w:4}); B.button(-2,'b',{dur:0,color:AM});
    B.timed(4,'b',{gap:2.2,w:3.5,glow:AM});
    B.timed(4,'b',{gap:1.4,dy:.4,w:3.5,glow:AM}); B.bat(-2,2.4,{model:'bat'});
    B.plat(10,{gap:2.2,dy:.4,kind:'pad',w:7}).crate('mystery',-5,{off:-2}); B.cp(-3);                                       // CP2
    B.turn('N',{gap:2.2,size:7});
    B.sink(2.6,{gap:2.2,w:2.6,off:-1});
    B.sink(2.6,{gap:2.2,w:2.6,off:1});
    B.plat(3,{gap:2.2,kind:'stone',w:3});
    B.mover(4,{gap:2.4,amp:2.2,spd:1.0,w:3,glow:AM});
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:8}); B.walker(-7,-2,{model:'slug',spd:1.6}); B.cp(-3);                              // CP3
    B.branch(B=>{ B.plat(4,{gap:-11,dy:3.2,kind:'deck',w:3,off:-6,apples:false}); B.relic(-2,{off:-6}); });
    B.turn('W',{gap:2.2,size:7});
    B.plat(5,{kind:'deck',w:4}); B.button(-2,'c',{dur:0,color:AM});
    B.timed(10,'c',{gap:2.2,w:3.5,glow:AM}); B.bat(-5,2.6,{model:'bat',axis:'x',amp:2}); B.apples(3);
    B.sink(2.6,{gap:2.2,w:2.6});
    B.plat(9,{gap:2.2,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                           // CP4
    B.turn('N',{gap:2.2,size:7});
    B.sink(2.6,{gap:2.2,w:2.6});
    B.sink(2.6,{gap:2.2,w:2.6,off:1});
    B.plat(9,{gap:2.2,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                           // CP5
    // ---- E: east: the last lantern lights boardwalks with a lily between them, a bat, a raft
    B.turn('E',{gap:2.2,size:7});
    B.plat(5,{kind:'deck',w:4}); B.button(-2,'d',{dur:0,color:AM});
    B.timed(4,'d',{gap:2.2,w:3.5,glow:AM});
    B.sink(2.6,{gap:2.2,dy:.4,w:2.6});
    B.timed(4,'d',{gap:2.2,dy:.4,w:3.5,glow:AM}); B.bat(-2,2.4,{model:'bat'});
    B.plat(3,{gap:2.2,kind:'stone',w:3});
    B.mover(4,{gap:2.4,amp:2.2,spd:1.1,w:3,glow:AM});
    B.plat(14,{gap:2.4,dy:.4,kind:'ground',w:10}).apples(6); B.goal(-6);
  },
});

// 7-2 Rootmaze Hollow — signature: ROOTS that grow out of the walls (sliding ledges) + toadstools that bounce you.
LVX.level('7-2',{name:'7-2 Rootmaze Hollow',sub:'The roots move, so do you',theme:'marsh',sky:['#3a4a2a','#7a8a5a'],fog:0x5a6a44,fogN:50,fogF:170,amb:.62},{
  theme:'marsh', mood:{hor:0x9ab06a,sun:0xe0f0a0,fog:0x5a6a3a,light:.85,tint:0xd8f0a0}, hint:'7-2 Rootmaze Hollow — roots slide in and out of the walls. Toadstools bounce you up!',
  build(B){
    B.start(0,0,-2,'E',{w:6});
    B.plat(12,{kind:'ground',w:7}).apples(4);
    B.retract(3,{gap:2.4,phase:0});
    B.retract(3,{gap:2.4,phase:2});
    B.plat(8,{gap:2.4,dy:.4,kind:'root',w:5}); B.spring(-2,{pow:19});
    B.plat(10,{gap:1,dy:4.4,kind:'pad',w:7}); B.walker(-8,-2,{model:'beetle',spd:1.8}); B.cp(-3);                           // CP1
    B.turn('N',{gap:2.2,size:7});
    B.retract(3,{gap:2.4,phase:.5});
    B.retract(3,{gap:2.4,dy:.4,phase:2.5});
    B.retract(3,{gap:2.4,dy:.4,phase:.5});
    B.plat(6,{gap:2.4,dy:.4,kind:'root',w:5}); B.bat(1.4,2.4,{model:'puffmoth'});
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:8}).crate('mystery',-4,{off:2.5}); B.cp(-3);                                       // CP2
    B.turn('E',{gap:2.2,size:7});
    B.plat(8,{kind:'root',w:5}); B.spring(-2,{pow:19});
    B.plat(6,{gap:1,dy:4.4,kind:'root',w:5}).apples(2);
    B.mover(4,{gap:2.6,amp:2.4,spd:1.0,w:4});
    B.retract(3,{gap:2.6,dy:.4,phase:1});
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:7}); B.walker(-7,-2,{model:'beetle',armored:true,spd:1.6}); B.cp(-3);              // CP3
    B.branch(B=>{ B.c.lat=-2.6; B.spring(-6,{pow:19}); B.plat(3,{gap:-7.6,dy:4.6,kind:'root',w:3,off:-6.6,apples:false}); B.relic(-1.5,{off:-6.6}); });
    B.turn('N',{gap:2.2,size:7});
    B.plat(10,{kind:'root',w:5}); B.walker(-8,-2,{model:'slug',spd:1.6}); B.apples(2);
    B.retract(3,{gap:2.4,phase:0});
    B.retract(3,{gap:2.4,dy:.4,phase:2});
    B.plat(7,{gap:2.4,dy:.4,kind:'root',w:5}); B.spring(-2,{pow:19});
    B.plat(9,{gap:1,dy:4.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                            // CP4
    B.turn('W',{gap:2.2,size:7});
    B.retract(3,{gap:2.4,phase:.6});
    B.plat(14,{gap:2.4,dy:.4,kind:'ground',w:10}).apples(6); B.goal(-6);
  },
});

// 7-3 Croaker Swamp — signature: GAS VENTS that pop you high + hopping frogs, over sinking mud.
LVX.level('7-3',{name:'7-3 Croaker Swamp',sub:'Pop, hop and don\'t sink',theme:'marsh',sky:['#4a5a3a','#a0a870'],fog:0x6a7a4a,fogN:50,fogF:170,amb:.64},{
  theme:'marsh', hint:'7-3 Croaker Swamp — swamp gas launches you when it bubbles. Mud sinks under you!',
  build(B){
    B.start(0,0,-2,'N',{w:6});
    B.plat(12,{kind:'ground',w:8}).apples(4); B.walker(-6,-2,{model:'frog',hop:8,spd:1.8});
    B.plat(8,{gap:2.2,kind:'pad',w:6}); B.geyser(-2.6,{period:3,pow:19,color:0xc8ff80});
    B.plat(8,{gap:1.2,dy:4.4,kind:'pad',w:7}).apples(3); B.cp(-3);                                                          // CP1
    B.turn('E',{gap:2.2,size:8});
    B.sink(3,{gap:2.2,w:3.2,look:'sand',color:0x5a4a2a});
    B.sink(3,{gap:2.2,w:3.2,look:'sand',color:0x5a4a2a});
    B.plat(10,{gap:2.2,dy:.4,kind:'root',w:5}); B.walker(-8,-2,{model:'frog',hop:8,spd:2}); B.apples(3);
    B.plat(8,{gap:2.6,dy:.4,kind:'pad',w:6}); B.geyser(-2.6,{period:2.8,pow:19,color:0xc8ff80});
    B.plat(9,{gap:1.2,dy:4.4,kind:'pad',w:7}).crate('mystery',-5,{off:-2}); B.cp(-3);                                       // CP2
    B.turn('N',{gap:2.2,size:7});
    B.sink(2.6,{gap:2.2,w:2.6});
    B.sink(2.6,{gap:2.2,w:2.6,off:1});
    B.plat(10,{gap:2.2,dy:.4,kind:'root',w:5}); B.walker(-8,-2,{model:'frog',hop:8,spd:2}); B.shooter(-3,{model:'jelly',h:1.8,period:3.4});
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:8}); B.cp(-3);                                                                      // CP3
    B.branch(B=>{ B.plat(4,{gap:-11,dy:3.2,kind:'root',w:3,off:-6,apples:false}); B.relic(-2,{off:-6}); });
    B.turn('W',{gap:2.2,size:7});
    B.plat(8,{kind:'pad',w:6}); B.geyser(-2.6,{period:3,pow:19,color:0xc8ff80});
    B.plat(6,{gap:1.2,dy:4.4,kind:'root',w:5}).apples(2);
    B.sink(3,{gap:2.4,w:3.2,look:'sand',color:0x5a4a2a});
    B.mover(4,{gap:2.4,amp:2.2,spd:1.0,w:4});
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                           // CP4
    B.turn('N',{gap:2.2,size:7});
    B.sink(2.6,{gap:2.2,w:2.6});
    B.plat(8,{gap:2.2,kind:'pad',w:6}); B.geyser(-2.6,{period:2.8,pow:19,color:0xc8ff80});
    B.plat(9,{gap:1.2,dy:4.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                          // CP5
    // ---- E: east over the last mud flats: a frog on the roots, two gas pops
    B.turn('E',{gap:2.2,size:7});
    B.sink(3,{gap:2.2,w:3.2,look:'sand',color:0x5a4a2a});
    B.plat(10,{gap:2.2,dy:.4,kind:'root',w:5}); B.walker(-8,-2,{model:'frog',hop:8,spd:2.2}); B.apples(3);
    B.plat(8,{gap:2.6,dy:.4,kind:'pad',w:6}); B.geyser(-2.6,{period:2.6,pow:19,color:0xc8ff80});
    B.plat(6,{gap:1.2,dy:4.4,kind:'root',w:5}); B.bat(1.4,2.4,{model:'bat'});
    B.plat(14,{gap:2.6,dy:.4,kind:'ground',w:10}).apples(6); B.goal(-6);
  },
});
