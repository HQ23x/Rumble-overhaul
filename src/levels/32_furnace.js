// 3-2 Furnace Floor — signature: STEAM VENTS that blast you up + fire jets. A climb up the inside of a furnace tower.
// intro: one vent on safe ground / develop: vents between fire jets, lifts / twist: vents that only fire every few seconds over lava /
// conclude: the cooled top floor.
LVX.level('3-2',{name:'3-2 Furnace Floor',sub:'Ride the steam, dodge the flames',theme:'factory',sky:['#ff9a5a','#3a2028'],fog:0xb0603a,fogN:55,fogF:180,amb:.55,dressSpec:{floor:'lava',water:0xff6a1a}},{
  theme:'factory', mood:{top:0x3a1010,hor:0xff6a2a,sun:0xff7a30,fog:0x8a3a20,light:1.15,tint:0xff8040,amb:0xc86a40,exp:1.35}, hint:'3-2 Furnace Floor — stand on a steam vent when it hisses and ride the blast up!',
  build(B){
    // ---- A: the furnace floor (north)
    B.start(0,0,-2,'N',{w:6});
    B.plat(12,{kind:'metal',w:8}).apples(4);
    B.plat(8,{gap:2.2,kind:'metal',w:6}); B.geyser(-2.6,{period:2.6,pow:19});
    B.plat(8,{gap:1.2,dy:4.6,kind:'metal',w:6}).apples(3); B.fire(-4,{phase:0});
    B.plat(10,{gap:2.4,dy:.6,kind:'metal',w:8}); B.walker(-8,-2,{model:'boltbot',armored:true,spd:1.5}); B.cp(-3);               // CP1
    // ---- B: east, first tier: fire jets and a lift
    B.turn('E',{gap:2.2,dy:.6,size:8});
    B.plat(14,{kind:'metal',w:5}); B.fire(-10,{phase:0}); B.fire(-5,{phase:1.4}); B.apples(3);
    B.lift(3,{gap:2.4,rise:3.6,spd:1.2});
    B.plat(6,{gap:2.4,dy:.2,kind:'metal',w:5}).apples(2);
    B.plat(8,{gap:2.6,dy:.4,kind:'metal',w:6}); B.geyser(-2.6,{period:3,pow:19});
    B.plat(10,{gap:1.2,dy:4.4,kind:'metal',w:7}).apples(3).crate('mystery',-5,{off:-2}); B.cp(-3);                         // CP2
    // ---- C: north then west, second tier: vents over the lava pit, a drone
    B.turn('N',{gap:2.2,dy:.6,size:7});
    B.plat(4,{dy:1,kind:'metal',w:5});
    B.turn('W',{gap:2,dy:.8,size:7});
    B.plat(6,{gap:2.4,kind:'metal',w:5}); B.walker(-5,-2,{model:'boltbot',spd:1.6});
    B.mover(4,{gap:2.6,amp:2.4,spd:1.1,w:4});
    B.plat(8,{gap:2.6,dy:.4,kind:'metal',w:6}); B.geyser(-2.6,{period:3.2,pow:19,phase:1}); B.apples(2);
    B.plat(6,{gap:1.2,dy:4.6,kind:'metal',w:6}); B.fire(-3,{phase:.7});
    B.plat(10,{gap:2.6,dy:.4,kind:'metal',w:7}); B.walker(-8,-2,{model:'boltbot',armored:true,spd:1.6}); B.cp(-3);          // CP3
    // optional: the golden apple above a vent (ride it high and steer onto the gantry)
    B.branch(B=>{ B.plat(4,{gap:-9,dy:7.4,kind:'metal',w:3,off:-6,apples:false}); B.relic(-2,{off:-6}); });
    // ---- D: north then east, third tier: lifts and fire
    B.turn('N',{gap:2.2,dy:.6,size:7});
    B.plat(4,{dy:1,kind:'metal',w:5});
    B.turn('E',{gap:2,dy:.8,size:7});
    B.lift(3,{gap:2.4,rise:3.4,spd:1.3,phase:1});
    B.plat(14,{gap:2.4,dy:.2,kind:'metal',w:5}); B.fire(-11,{phase:.3}); B.fire(-7,{phase:1.2}); B.fire(-3,{phase:2.1}); B.apples(4);
    B.plat(5,{gap:2.6,dy:.6,kind:'metal',w:4}); B.bat(1.4,2.4,{model:'puffmoth'});
    B.plat(10,{gap:2.6,dy:.4,kind:'metal',w:7}).apples(2); B.cp(-3);                                                        // CP4
    // ---- E: the cooled top floor
    B.turn('N',{gap:2.2,dy:.6,size:7});
    B.plat(8,{kind:'metal',w:6}); B.geyser(-2.6,{period:2.8,pow:19});
    B.plat(6,{gap:1.2,dy:4.4,kind:'metal',w:6}).apples(2);
    B.crumble(3,{gap:2.4,w:4});
    B.plat(14,{gap:2.4,dy:.6,kind:'metal',w:10}).apples(6); B.goal(-6);
  },
});
