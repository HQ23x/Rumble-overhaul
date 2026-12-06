// 5-1 Glowcap Cavern — signature: DARKNESS. Touch the crystal plates to light glowing bridges (they stay lit); glowcaps bounce you.
// intro: a crystal plate and a short lit bridge / develop: glowcaps between plates, bats in the dark / twist: a plate whose bridge
// leads past a sliding ledge / conclude: the cave mouth.
LVX.level('5-1',{name:'5-1 Glowcap Cavern',sub:'Light the way',theme:'crystal',sky:['#1a1e3a','#3a4a7a'],fog:0x1a1e34,fogN:30,fogF:120,amb:.45},{
  theme:'crystal', dark:true, hint:'5-1 Glowcap Cavern — touch the blue crystal plates to light a bridge. Glowcaps bounce you up!',
  build(B){
    const CY=0x6ae8ff;
    // ---- A: the cave mouth (north)
    B.start(0,0,-2,'N',{w:6});
    B.plat(12,{kind:'ground',w:8}).apples(4);
    B.button(-2,'a',{dur:0,color:CY});
    B.timed(4,'a',{gap:2.2,w:4,glow:CY});
    B.timed(4,'a',{gap:.6,dy:.4,w:4,glow:CY}); B.apples(3);
    B.plat(10,{gap:2.2,dy:.4,kind:'pad',w:8}); B.walker(-8,-2,{model:'slug',spd:1.4}); B.cp(-2);                             // CP1
    // ---- B: east, glowcaps up the crystal shelves
    B.turn('E',{gap:2.2,dy:.6,size:8});
    B.plat(8,{kind:'ledge',w:5}).apples(2); B.spring(-2,{pow:19});
    B.plat(6,{gap:1,dy:4.4,kind:'ledge',w:5}).apples(2);
    B.plat(5,{gap:2.6,dy:.4,kind:'ledge',w:4}); B.bat(1.4,2.4,{model:'bat',wait:true});
    B.plat(7,{gap:2.6,dy:.4,kind:'ledge',w:5}); B.spring(-2,{pow:19});
    B.plat(10,{gap:1,dy:4.4,kind:'pad',w:7}).apples(3).crate('mystery',-5,{off:-2}); B.cp(-3);                              // CP2
    // ---- C: north through the dark gallery: two plates, two bridges
    B.turn('N',{gap:2.2,size:7});
    B.plat(5,{kind:'ledge',w:5}); B.button(-2,'b',{dur:0,color:CY});
    B.timed(6,'b',{gap:2.2,w:3.5,glow:CY}); B.apples(3);
    B.plat(6,{gap:2.2,dy:.4,kind:'ledge',w:5}); B.button(-2,'c',{dur:0,color:CY});
    B.timed(4,'c',{gap:2.2,w:3.5,glow:CY});
    B.timed(4,'c',{gap:1.6,dy:.6,w:3.5,off:1,glow:CY}); B.apples(2);
    B.plat(9,{gap:2.2,dy:.4,kind:'pad',w:8}); B.walker(-7,-2,{model:'slug',spd:1.6}); B.cp(-3);                              // CP3
    // optional: a geode with the golden apple behind a glowcap
    B.branch(B=>{ B.c.lat=-2.8; B.spring(-6.5,{pow:19}); B.plat(3,{gap:-8,dy:4.6,kind:'ledge',w:3,off:-7,apples:false}); B.relic(-1.5,{off:-7}); });
    // ---- D: west: a plate, a bridge, then sliding ledges and a glowcap
    B.turn('W',{gap:2.2,size:7});
    B.plat(5,{kind:'ledge',w:5}); B.button(-2,'d',{dur:0,color:CY});
    B.timed(8,'d',{gap:2.2,w:3.5,glow:CY}); B.apples(3);
    B.retract(3,{gap:2.4,phase:0});
    B.retract(3,{gap:2.4,dy:.4,phase:2});
    B.plat(7,{gap:2.4,dy:.4,kind:'ledge',w:5}); B.spring(-2,{pow:19});
    B.plat(9,{gap:1,dy:4.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                            // CP4
    // ---- E: north to the exit
    B.turn('N',{gap:2.2,size:7});
    B.plat(6,{kind:'ledge',w:5}).apples(2); B.bat(-3,2.4,{model:'bat',axis:'x',amp:2});
    B.crumble(3,{gap:2.4,w:4});
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                           // CP5
    // ---- F: east: the last plate lights a split bridge, a glowcap pops you up to the exit
    B.turn('E',{gap:2.2,size:7});
    B.plat(5,{kind:'ledge',w:5}); B.button(-2,'e',{dur:0,color:CY});
    B.timed(5,'e',{gap:2.2,w:3.5,glow:CY}); B.apples(2);
    B.timed(4,'e',{gap:1.8,dy:.6,w:3.5,off:-1,glow:CY});
    B.plat(8,{gap:2.2,dy:.4,kind:'ledge',w:5}); B.walker(-7,-4,{model:'slug',spd:1.6}); B.spring(-1.5,{pow:19});
    B.plat(14,{gap:1,dy:4.4,kind:'pad',w:10}).apples(6); B.goal(-6);
  },
});
