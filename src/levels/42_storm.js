// 4-2 Storm Relic Run — signature: STORM BIRDS that dive at you + rope bridges that fall away in the wind.
// intro: one diving bird over a wide island / develop: birds over gaps, blinking storm clouds / twist: a collapsing bridge with a
// bird above it / conclude: the relic altar.
LVX.level('4-2',{name:'4-2 Storm Relic Run',sub:'Dodge the dive, outrun the bridge',theme:'sky',sky:['#5a6a8a','#c8d0e0'],fog:0x9aa6c0,fogN:60,fogF:200,amb:.7},{
  theme:'sky', mood:{top:0x3a4458,hor:0x8a94a8,bot:0x5a6478,sun:0xd0d8e8,fog:0x8a94a8,light:.72,tint:0xc0c8e0}, hint:'4-2 Storm Relic Run — birds dive when you pass under them. Keep moving, or stomp them!',
  build(B){
    // ---- A: east, side view across the islands
    B.start(0,0,-2,'E',{w:6});
    B.plat(12,{kind:'pad',w:8}).apples(4); B.diver(-4,{model:'owl'});
    B.plat(5,{gap:2.6,dy:.4,kind:'cloud',w:4});
    B.plat(5,{gap:2.6,dy:.6,kind:'cloud',w:4}).apples(2);
    B.plat(10,{gap:2.6,dy:.4,kind:'pad',w:6}); B.diver(-5,{model:'owl'}); B.apples(3);
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:7}); B.walker(-7,-2,{model:'puffmoth',spd:1.8}); B.cp(-3);                          // CP1
    // ---- B: north, blinking storm clouds
    B.turn('N',{gap:2.4,size:7});
    B.phase(3,{gap:2.4,period:3,on:2,phase:0,w:3,color:0xc8d0e0,glow:0xfff4a0});
    B.phase(3,{gap:2.4,period:3,on:2,phase:-1,w:3,off:1,color:0xc8d0e0,glow:0xfff4a0});
    B.plat(6,{gap:2.4,dy:.4,kind:'ledge',w:5}); B.updraft(-2,{h:7});
    B.plat(8,{gap:.8,dy:5.6,kind:'pad',w:6}).apples(3); B.diver(-6.5,{model:'owl'});
    B.phase(3,{gap:2.4,period:3,on:2,phase:0,w:3,color:0xc8d0e0,glow:0xfff4a0});
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:8}).crate('mystery',-4,{off:-2.5}); B.cp(-3);                                      // CP2
    // ---- C: east over the rope bridge (falls behind you, a bird above it)
    B.turn('E',{gap:2.4,size:7});
    B.plat(4,{kind:'pad',w:5});
    B.bridge(32,{gap:.4,gaps:[8,15,16,24],speed:5.2,delay:.9}); B.apples(6);
    B.plat(10,{gap:.6,kind:'pad',w:7}).apples(2); B.cp(-3);                                                                 // CP3
    // optional: a cloud stair to the golden apple off the bridge end
    B.branch(B=>{ B.plat(3,{gap:-6,dy:2.4,kind:'cloud',w:3,off:-6,apples:false}); B.plat(3,{gap:1.4,dy:2.4,kind:'cloud',w:3,off:-6,apples:false}); B.relic(-1.5,{off:-6}); });
    // ---- D: north: updraft + birds + gust
    B.turn('N',{gap:2.4,size:7});
    B.plat(10,{kind:'pad',w:5}); B.push(-5,{toward:-1,force:8.5,phase:0,color:0xffffff}); B.apples(2);
    B.plat(6,{gap:2.6,dy:.4,kind:'pad',w:6}); B.updraft(-2,{h:8});
    B.plat(6,{gap:.8,dy:6.4,kind:'ledge',w:5}).apples(2);
    B.plat(5,{gap:2.6,dy:.4,kind:'cloud',w:4}); B.bat(1.4,2.4,{model:'puffmoth'});
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:8}); B.diver(-8,{model:'owl'}); B.cp(-2.5);                                          // CP4
    // ---- E: west to the relic altar
    B.turn('W',{gap:2.4,size:7});
    B.phase(3,{gap:2.4,period:2.8,on:1.9,phase:0,w:3,color:0xc8d0e0,glow:0xfff4a0});
    B.phase(3,{gap:2.4,period:2.8,on:1.9,phase:-.95,w:3,color:0xc8d0e0,glow:0xfff4a0});
    B.plat(6,{gap:2.4,dy:.4,kind:'ledge',w:5}).apples(2);
    B.plat(14,{gap:2.6,dy:.4,kind:'pad',w:10}).apples(6); B.goal(-6);
  },
});
