// World 6 — Frost Peaks
// 6-1 Snowstep Cliffs — signature: SLIPPERY ICE + snowballs rolling down. intro: a flat ice sheet / develop: ice ledges with short
// run-ups, penguins sliding / twist: snowballs on ice / conclude: the hut on the ridge.
LVX.level('6-1',{name:'6-1 Snowstep Cliffs',sub:'Slide, slip and stomp',theme:'frost',sky:['#a8d8ff','#f0f8ff'],fog:0xdce8f4,fogN:70,fogF:210,amb:.82},{
  theme:'frost', mood:{hor:0xfff0d8,sun:0xffe0b0,tint:0xfff0e0,light:1.05}, hint:'6-1 Snowstep Cliffs — ice is slippery: start your jumps early and land in the middle!',
  build(B){
    B.start(0,0,-2,'N',{w:6});
    B.plat(12,{kind:'pad',w:8}).apples(4);
    B.plat(12,{gap:2.2,kind:'ice',slick:true,w:6}).apples(4);
    B.plat(5,{gap:2.4,dy:.6,kind:'ledge',w:5});
    B.plat(10,{gap:2.4,dy:.6,kind:'pad',w:8}); B.walker(-8,-2,{model:'penguin',spd:2.6}); B.cp(-3);                         // CP1
    B.turn('E',{gap:2.2,dy:.4,size:8});
    B.plat(6,{kind:'ice',slick:true,w:5}).apples(2);
    B.plat(5,{gap:2.6,dy:.6,kind:'ice',slick:true,w:4});
    B.plat(5,{gap:2.6,dy:.6,kind:'ice',slick:true,w:4}).apples(2);
    B.plat(16,{gap:2.6,dy:.4,kind:'pad',w:5}); B.roller(-15,-1,{look:'snow',r:.85,period:3.4}); B.apples(4);
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:7}).crate('mystery',-4,{off:-2}); B.cp(-3);                                        // CP2
    B.turn('N',{gap:2.2,size:7});
    B.plat(14,{kind:'ice',slick:true,w:6}); B.roller(-13,-1,{look:'snow',r:.8,period:3,phase:.8}); B.apples(3);
    B.plat(5,{gap:2.6,dy:.6,kind:'ledge',w:5}); B.diver(-2.5,{model:'owl'});
    B.plat(6,{gap:2.6,dy:.6,kind:'ice',slick:true,w:5});
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:8}); B.walker(-7,-2,{model:'penguin',spd:2.8}); B.cp(-3);                           // CP3
    B.branch(B=>{ B.plat(4,{gap:-11,dy:3.2,kind:'ice',slick:true,w:3,off:-6,apples:false}); B.relic(-2,{off:-6}); });
    B.turn('W',{gap:2.2,size:7});
    B.plat(5,{kind:'ice',slick:true,w:4});
    B.mover(4,{gap:2.6,amp:2.4,spd:1.0,w:4,glow:0x9ae8ff});
    B.plat(14,{gap:2.6,dy:.4,kind:'pad',w:5}); B.roller(-13,-1,{look:'snow',r:.85,period:3.2}); B.apples(3);
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                           // CP4
    B.turn('N',{gap:2.2,size:7});
    B.plat(8,{kind:'ice',slick:true,w:5}).apples(2);
    B.plat(5,{gap:2.6,dy:.6,kind:'ice',slick:true,w:4});
    B.plat(14,{gap:2.6,dy:.4,kind:'pad',w:10}).apples(6); B.goal(-6);
  },
});

// 6-2 Frozen Falls — signature: ICICLES falling from the frozen waterfall + SLUSH pads that sink. intro: one icicle / develop: slush
// steps, icicles over the walk / twist: lifts frozen in the falls with icicles above / conclude: the ice cave.
LVX.level('6-2',{name:'6-2 Frozen Falls',sub:'Mind the icicles',theme:'frost',sky:['#8ac0e8','#e0f0ff'],fog:0xc8dcef,fogN:60,fogF:200,amb:.78},{
  theme:'frost', hint:'6-2 Frozen Falls — icicles fall where the shadow grows. Slush sinks if you stand still!',
  build(B){
    B.start(0,0,-2,'E',{w:6});
    B.plat(14,{kind:'pad',w:7}); B.dropper(-6,{look:'icicle',period:3.4}); B.apples(4);
    B.sink(3,{gap:2.2,w:3.2,look:'sand',color:0xe8f2fa,hold:1.5});
    B.sink(3,{gap:2.2,w:3.2,look:'sand',color:0xe8f2fa,hold:1.5});
    B.plat(10,{gap:2.2,dy:.4,kind:'pad',w:7}); B.walker(-8,-2,{model:'penguin',spd:2.4}); B.cp(-3);                         // CP1
    B.plat(14,{gap:2.6,kind:'ledge',w:5}); B.dropper(-10,{look:'icicle',period:3.2}); B.dropper(-5,{look:'icicle',period:3.2,phase:1.6}); B.apples(3);
    B.lift(3,{gap:2.4,rise:3.6,spd:1.2,glow:0x9ae8ff});
    B.plat(6,{gap:2.4,dy:.2,kind:'ledge',w:5}).apples(2);
    B.sink(3,{gap:2.4,w:3.2,look:'sand',color:0xe8f2fa});
    B.plat(10,{gap:2.4,dy:.4,kind:'pad',w:7}).crate('mystery',-5,{off:-2}); B.cp(-3);                                       // CP2
    B.turn('N',{gap:2.2,size:7});
    B.retract(3,{gap:2.4,phase:0,glow:0x9ae8ff});
    B.retract(3,{gap:2.4,dy:.4,phase:1.8,glow:0x9ae8ff});
    B.plat(10,{gap:2.4,dy:.4,kind:'ledge',w:5}); B.dropper(-5,{look:'icicle',period:3}); B.apples(2);
    B.lift(3,{gap:2.4,rise:3.4,spd:1.3,glow:0x9ae8ff});
    B.plat(9,{gap:2.4,dy:.2,kind:'pad',w:8}); B.walker(-7,-2,{model:'penguin',spd:2.6}); B.cp(-3);                           // CP3
    B.branch(B=>{ B.plat(4,{gap:-11,dy:3.2,kind:'ice',slick:true,w:3,off:-6,apples:false}); B.relic(-2,{off:-6}); });
    B.turn('E',{gap:2.2,size:7});
    B.sink(3,{gap:2.4,w:3.2,look:'sand',color:0xe8f2fa});
    B.sink(3,{gap:2.4,dy:.4,w:3.2,look:'sand',color:0xe8f2fa});
    B.plat(14,{gap:2.4,dy:.4,kind:'ledge',w:5}); B.dropper(-11,{look:'icicle',period:3}); B.dropper(-7,{look:'icicle',period:3,phase:1}); B.dropper(-3,{look:'icicle',period:3,phase:2}); B.apples(3);
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                           // CP4
    B.plat(6,{gap:2.6,kind:'ice',slick:true,w:5}); B.bat(1.4,2.4,{model:'wisp'});
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                           // CP5
    // ---- E: north up the frozen falls: a lift, an icicle walk, a last slush step
    B.turn('N',{gap:2.2,size:7});
    B.lift(3,{gap:2.4,rise:3.6,spd:1.2,glow:0x9ae8ff});
    B.plat(12,{gap:2.4,dy:.2,kind:'ledge',w:5}); B.dropper(-9,{look:'icicle',period:2.8}); B.dropper(-4,{look:'icicle',period:2.8,phase:1.4}); B.apples(3);
    B.sink(3,{gap:2.4,w:3.2,look:'sand',color:0xe8f2fa,hold:1.2});
    B.plat(14,{gap:2.4,dy:.4,kind:'pad',w:10}).apples(6); B.goal(-6);
  },
});

// 6-3 Avalanche Ridge — signature: the AVALANCHE: big snowballs down the slopes + a snow bridge that collapses.
// intro: a single big snowball on a wide slope / develop: snowballs in pairs, springs / twist: snowballs on ice /
// conclude: the bridge off the ridge.
LVX.level('6-3',{name:'6-3 Avalanche Ridge',sub:'Run before the mountain does',theme:'frost',sky:['#9ac8f0','#ffffff'],fog:0xe0ecf8,fogN:60,fogF:210,amb:.84},{
  theme:'frost', mood:{top:0x8a9ab0,hor:0xd8e0ea,fog:0xc8d2de,light:.8,tint:0xe0e8ff}, hint:'6-3 Avalanche Ridge — jump the snowballs, or spin to smash them!',
  build(B){
    B.start(0,0,-2,'N',{w:6});
    B.plat(18,{kind:'pad',w:7}); B.roller(-16,-1,{look:'snow',r:1.1,period:3.6,spd:6.5}); B.apples(5);
    B.plat(5,{gap:2.6,dy:.6,kind:'ledge',w:5}).apples(2);
    B.plat(10,{gap:2.6,dy:.6,kind:'pad',w:8}); B.walker(-8,-2,{model:'penguin',spd:2.6}); B.cp(-3);                         // CP1
    B.turn('E',{gap:2.2,dy:.4,size:8});
    B.plat(16,{kind:'pad',w:5}); B.roller(-15,-1,{look:'snow',r:.9,period:3}); B.roller(-15,-1,{look:'snow',r:.9,period:3,phase:1.5}); B.apples(4);
    B.plat(7,{gap:2.6,dy:.6,kind:'ledge',w:5}); B.spring(-2,{pow:19});
    B.plat(10,{gap:1,dy:4.4,kind:'pad',w:7}).crate('mystery',-5,{off:-2}); B.cp(-3);                                        // CP2
    B.turn('N',{gap:2.2,size:7});
    B.plat(16,{kind:'ice',slick:true,w:6}); B.roller(-15,-1,{look:'snow',r:1,period:3.4}); B.apples(3);
    B.plat(5,{gap:2.6,dy:.6,kind:'ledge',w:5}); B.diver(-2.5,{model:'owl'});
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:8}); B.walker(-7,-2,{model:'penguin',spd:2.8}); B.cp(-3);                           // CP3
    B.branch(B=>{ B.c.lat=-2.8; B.spring(-6.5,{pow:19}); B.plat(3,{gap:-8,dy:4.6,kind:'ledge',w:3,off:-7,apples:false}); B.relic(-1.5,{off:-7}); });
    B.turn('W',{gap:2.2,size:7});
    B.plat(16,{kind:'pad',w:5}); B.roller(-15,-1,{look:'snow',r:1.1,period:3.2,spd:7}); B.apples(4);
    B.plat(6,{gap:2.6,dy:.6,kind:'ice',slick:true,w:5});
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                           // CP4
    B.turn('N',{gap:2.2,size:7});
    B.plat(4,{kind:'ledge',w:5});
    B.bridge(30,{gap:.4,gaps:[7,8,16,23],speed:5.8,delay:.7}); B.apples(5);
    B.plat(14,{gap:.6,kind:'pad',w:10}).apples(6); B.goal(-6);
  },
});
