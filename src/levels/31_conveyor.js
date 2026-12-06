// 3-1 Conveyor Works — signature: CONVEYOR BELTS that carry you with, against and sideways.
// intro: a belt against you on safe ground / develop: belts that push you toward the edge, a crusher over a fast belt /
// twist: barrels riding the belts toward you / conclude: a long fast belt to the loading bay.
LVX.level('3-1',{name:'3-1 Conveyor Works',sub:'Ride the belts, mind the presses',theme:'factory',sky:['#9fb0c0','#4a5260'],fog:0x9aa0aa,fogN:60,fogF:190,amb:.62},{
  theme:'factory', hint:'3-1 Conveyor Works — belts carry you. Watch which way the arrows point!',
  build(B){
    // ---- A: the loading floor (east, side view)
    B.start(0,0,-2,'E',{w:6});
    B.plat(10,{kind:'metal',w:7}).apples(3).crate('basic',-5,{off:-2}).crate('basic',-5,{off:-2,stack:1});
    B.belt(12,{gap:2.2,way:'against',spd:3,w:5}); B.apples(4);
    B.plat(5,{gap:2.4,dy:.6,kind:'metal',w:5});
    B.belt(14,{gap:2.4,way:'with',spd:4.5,w:5}); B.crusher(-8,{phase:0}); B.apples(4);
    B.plat(10,{gap:2.8,dy:.6,kind:'metal',w:7}); B.walker(-8,-2,{model:'boltbot',armored:true,spd:1.5}); B.cp(-3);              // CP1
    // ---- B: north along the sorting line: belts push toward the edge
    B.turn('N',{gap:2.2,dy:.6,size:7});
    B.belt(10,{way:'east',spd:2.6,w:5}); B.apples(3);
    B.plat(4,{gap:2.4,dy:.6,kind:'metal',w:4});
    B.belt(10,{gap:2.4,way:'west',spd:3,w:5}); B.apples(3);
    B.plat(6,{gap:2.4,dy:.6,kind:'metal',w:5}); B.shooter(-2,{model:'buzzdrone',h:1.6,period:3});
    B.belt(12,{gap:2.4,way:'against',spd:3.4,w:5}); B.spikes(-6,2,{phase:.8}); B.apples(3);
    B.plat(9,{gap:2.4,dy:.6,kind:'metal',w:8}).crate('mystery',-4,{off:-2.5}); B.cp(-3);                                    // CP2
    // ---- C: east on the upper line: a lift, then barrels riding the belt at you
    B.turn('E',{gap:2.2,size:7});
    B.lift(3,{gap:2.4,rise:3.4,spd:1.3});
    B.plat(5,{gap:2.4,dy:.2,kind:'metal',w:5}).apples(2);
    B.belt(16,{gap:2.4,way:'with',spd:3,w:5}); B.roller(-15,-1,{look:'barrel',r:.6,period:3.4}); B.apples(4);
    B.mover(4,{gap:2.6,amp:2.4,spd:1.1,w:4});
    B.plat(10,{gap:2.6,dy:.4,kind:'metal',w:7}); B.walker(-8,-2,{model:'boltbot',spd:2.2}); B.cp(-3);                         // CP3
    // optional: the golden apple on a gantry above the line (double jump from the pad's back)
    B.branch(B=>{ B.plat(4,{gap:-8,dy:3.2,kind:'metal',w:3,off:-6,apples:false}); B.relic(-2,{off:-6}); B.apples(2,{off:-6}); });
    // ---- D: north through the press hall
    B.turn('N',{gap:2.2,dy:.6,size:7});
    B.belt(18,{way:'with',spd:3,w:5}); B.crusher(-14,{phase:0}); B.crusher(-8,{phase:1.2}); B.crusher(-3,{phase:2.4}); B.apples(4);
    B.plat(5,{gap:2.6,dy:.6,kind:'metal',w:5}).apples(2);
    B.belt(10,{gap:2.4,way:'against',spd:3.6,w:5}); B.bat(-5,2.6,{model:'puffmoth',axis:'x',amp:2});
    B.plat(9,{gap:2.4,dy:.6,kind:'metal',w:8}); B.cp(-3);                                                                    // CP4
    // ---- E: west to the loading bay on one long fast belt
    B.turn('W',{gap:2.2,size:7});
    B.belt(22,{way:'with',spd:5,w:5}); B.spikes(-16,2,{phase:0}); B.spikes(-7,2,{phase:2.4}); /* wave: drops just as you arrive from the first strip at belt speed */ B.apples(6);
    B.plat(14,{gap:2.6,dy:.6,kind:'metal',w:10}).apples(5); B.goal(-6);
  },
});
