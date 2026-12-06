// 5-3 Crystal Collapse — signature: STALACTITES that fall from the roof + blinking crystal platforms; the cavern caves in.
// intro: one falling stalactite with a clear shadow / develop: stalactites on the walkways, blinking crystals / twist: blinking
// crystals under falling rock / conclude: the collapsing crystal bridge out.
LVX.level('5-3',{name:'5-3 Crystal Collapse',sub:'Watch the shadows above',theme:'crystal',sky:['#2a1a3a','#7a5aa8'],fog:0x2a2040,fogN:40,fogF:150,amb:.52},{
  theme:'crystal', mood:{top:0x1a0a2a,hor:0x7a4ab0,sun:0xc89aff,fog:0x3a2a5a,light:.85,tint:0xc89aff}, hint:'5-3 Crystal Collapse — a dark shadow means rock is about to fall there!',
  build(B){
    // ---- A: the cave floor (north)
    B.start(0,0,-2,'N',{w:6});
    B.plat(14,{kind:'ground',w:8}); B.dropper(-6,{look:'rock',period:3.4}); B.apples(4);
    B.phase(3,{gap:2.4,period:3.2,on:2.2,w:3,glow:0xc890ff});
    B.phase(3,{gap:2.4,period:3.2,on:2.2,phase:-1.1,w:3,glow:0xc890ff});
    B.plat(10,{gap:2.4,dy:.4,kind:'pad',w:8}); B.walker(-8,-2,{model:'crab',spd:1.8}); B.cp(-3);                             // CP1
    // ---- B: east along the crystal shelf: falling rock
    B.turn('E',{gap:2.2,dy:.4,size:8});
    B.plat(14,{kind:'ledge',w:5}); B.dropper(-10,{look:'rock',period:3.2}); B.dropper(-5,{look:'rock',period:3.2,phase:1.6}); B.apples(3);
    B.plat(5,{gap:2.6,dy:.6,kind:'ledge',w:4}); B.bat(1.4,2.4,{model:'bat'});
    B.phase(3,{gap:2.4,dy:.4,period:3,on:2,w:3,glow:0xc890ff});
    B.plat(10,{gap:2.4,dy:.4,kind:'pad',w:7}).crate('mystery',-5,{off:-2}); B.cp(-3);                                      // CP2
    // ---- C: north: blinking crystals under falling rock
    B.turn('N',{gap:2.2,size:7});
    B.phase(3,{gap:2.4,period:3,on:2,w:3,glow:0xc890ff});
    B.phase(3,{gap:2.4,period:3,on:2,phase:-1,w:3,off:1,glow:0xc890ff});
    B.plat(10,{gap:2.4,dy:.4,kind:'ledge',w:5}); B.dropper(-5,{look:'rock',period:3}); B.apples(2);
    B.phase(3,{gap:2.4,period:3,on:2,w:3,glow:0xc890ff});
    B.phase(3,{gap:2.4,dy:.4,period:3,on:2,phase:-1,w:3,off:-1,glow:0xc890ff});
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:8}); B.walker(-7,-2,{model:'crab',spd:2}); B.cp(-3);                                // CP3
    // optional: the golden apple in a crystal niche (blinking steps up)
    B.branch(B=>{ B.phase(3,{gap:-7,dy:2.2,period:3,on:2,w:3,off:-6,apples:false,glow:0xc890ff}); B.phase(3,{gap:.6,dy:1.8,period:3,on:2,phase:-1,w:3,off:-6,apples:false,glow:0xc890ff}); B.relic(-1.5,{off:-6}); });
    // ---- D: west: stalactites and a crusher-like column
    B.turn('W',{gap:2.2,size:7});
    B.plat(16,{kind:'ledge',w:5}); B.dropper(-13,{look:'rock',period:3}); B.dropper(-8,{look:'rock',period:3,phase:1}); B.dropper(-3,{look:'rock',period:3,phase:2}); B.apples(4);
    B.crumble(3,{gap:2.4,w:4});
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                          // CP4
    // ---- E: north over the collapsing crystal bridge
    B.turn('N',{gap:2.2,size:7});
    B.plat(4,{kind:'ledge',w:5});
    B.bridge(30,{gap:.4,gaps:[6,7,15,22],speed:5.6,delay:.8}); B.apples(5);
    B.plat(14,{gap:.6,kind:'pad',w:10}).apples(6); B.goal(-6);
  },
});
