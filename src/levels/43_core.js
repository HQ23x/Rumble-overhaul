// 4-3 Core Ascent — signature: SWINGING BLADES and LIFTS inside a volcano; lava below. A tall climb.
// intro: a lift on safe ground / develop: blades across the walkways, lifts between tiers / twist: lifts with a blade beside them,
// fire walks / conclude: the vent at the top.
LVX.level('4-3',{name:'4-3 Core Ascent',sub:'Climb the heart of the mountain',theme:'core',sky:['#3a1a1a','#ff6a3a'],fog:0x5a2a20,fogN:50,fogF:170,amb:.5},{
  theme:'core', mood:{top:0x2a0a0a,hor:0xff4a1a,sun:0xff5a20,fog:0x5a1a10,light:.85,tint:0xff6a30}, hint:'4-3 Core Ascent — time your run past the swinging blades and ride the lifts up!',
  build(B){
    // ---- A: the lava floor (north)
    B.start(0,0,-2,'N',{w:6});
    B.plat(12,{kind:'pad',w:8}).apples(4);
    B.plat(10,{gap:2.4,kind:'ledge',w:5}); B.blade(-5,{phase:0}); B.apples(2);
    B.lift(3,{gap:2.4,rise:3.6,spd:1.2});
    B.plat(10,{gap:2.4,dy:.2,kind:'pad',w:8}); B.walker(-8,-2,{model:'slug',spd:1.4}); B.cp(-3);                              // CP1
    // ---- B: east, tier 1: blades and fire
    B.turn('E',{gap:2.4,dy:.4,size:8});
    B.plat(24,{kind:'ledge',w:5}); B.blade(-19,{phase:0}); B.fire(-11.5,{phase:.6}); B.blade(-5,{phase:1.3}); B.apples(4);
    B.lift(3,{gap:2.4,rise:3.6,spd:1.2,phase:1});
    B.plat(6,{gap:2.4,dy:.2,kind:'ledge',w:5}).apples(2);
    B.plat(9,{gap:2.6,dy:.6,kind:'pad',w:7}).crate('mystery',-4,{off:-2}); B.cp(-3);                                        // CP2
    // ---- C: north + west, tier 2
    B.turn('N',{gap:2.4,dy:.6,size:7});
    B.lift(3,{gap:2.4,rise:3.4,spd:1.3});
    B.turn('W',{gap:2.2,dy:.2,size:7});
    B.plat(18,{gap:0,kind:'ledge',w:5}); B.fire(-15,{phase:0}); B.fire(-11.5,{phase:1.4}); B.blade(-4.8,{phase:.4}); B.apples(3);
    B.crumble(3,{gap:2.4,w:4});
    B.crumble(3,{gap:2.4,dy:.6,w:4});
    B.plat(9,{gap:2.4,dy:.6,kind:'pad',w:7}); B.walker(-7,-2,{model:'slug',spd:1.6}); B.cp(-3);                              // CP3
    // optional: a basalt shelf with the golden apple above the crumbles
    B.branch(B=>{ B.plat(4,{gap:-12,dy:3.2,kind:'ledge',w:3,off:-6,apples:false}); B.relic(-2,{off:-6}); });
    // ---- D: north + east, tier 3: lifts beside blades
    B.turn('N',{gap:2.4,dy:.6,size:7});
    B.lift(3,{gap:2.4,rise:3.4,spd:1.3,phase:.5});
    B.turn('E',{gap:2.2,dy:.2,size:7});
    B.plat(11,{kind:'ledge',w:5}); B.blade(-5.5,{phase:0}); B.apples(2);
    B.lift(3,{gap:2.4,rise:3.6,spd:1.2});
    B.plat(10,{gap:2.4,dy:.2,kind:'ledge',w:5}); B.fire(-6,{phase:.2}); B.fire(-2.5,{phase:1.6}); B.apples(2);
    B.plat(5,{gap:2.6,dy:.4,kind:'ledge',w:4}); B.bat(1.4,2.4,{model:'bat'});
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                          // CP4
    // ---- E: the vent at the top
    B.turn('N',{gap:2.4,dy:.6,size:7});
    B.plat(8,{kind:'pad',w:6}); B.geyser(-2.6,{period:2.8,pow:19,color:0xffb080});
    B.plat(6,{gap:1.2,dy:4.4,kind:'ledge',w:6}).apples(2);
    B.plat(14,{gap:2.4,dy:.6,kind:'pad',w:10}).apples(6); B.goal(-6);
  },
});
