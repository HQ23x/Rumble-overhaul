// 4-3 Core Ascent — signature: PENDULUM BLADES + LIFTS. Shape: a VERTICAL TOWER inside the volcano: short east/west floors,
// each one ending in a lift, joined by short north steps — every floor is ~9 m above the last, ~38 m of climb in all.
// intro: a lift on safe ground, one slow blade / develop: blade + fire on a floor, a lift straight up the shaft /
// twist: two blades out of step on one floor / conclude: a last blade and lift, the vent to the top.
LVX.level('4-3',{name:'4-3 Core Ascent',sub:'Climb the heart of the mountain',theme:'core',sky:['#3a1a1a','#ff6a3a'],fog:0x5a2a20,fogN:50,fogF:170,amb:.5},{
  theme:'core', mood:{top:0x2a0a0a,hor:0xff4a1a,sun:0xff5a20,fog:0x5a1a10,light:.85,tint:0xff6a30}, hint:'4-3 Core Ascent — time your run past the swinging blades and ride the lifts up the tower!',
  build(B){
    // ---- A: the core floor (north): a lift on safe ground
    B.start(0,1,-2,'N',{w:6});
    B.plat(9,{kind:'pad',w:8}).apples(3);                                                                       // y 1
    B.lift(3,{gap:1.6,rise:3.6,spd:1.7});                                                                       // 1 -> 4.6
    B.turn('E',{gap:2.2,dy:.4,size:8});                                                                         // 5.0
    // ---- floor 1 (east): the first blade
    B.plat(12,{kind:'ledge',w:5}); B.blade(-6,{phase:0}); B.apples(3);                                          // 5.0
    B.plat(3,{gap:2.4,dy:1.2,kind:'ledge',w:4});                                                                // 6.2 footing
    B.lift(3,{gap:2.2,rise:3.6,spd:1.7,phase:1});                                                               // -> 9.8
    B.turn('N',{gap:2.2,dy:.4,size:7}); B.cp();                                                                 // 10.2 CP1
    // ---- north steps up the shaft
    B.plat(3,{gap:2.2,dy:1.4,kind:'ledge',w:4}).apples(1);                                                      // 11.6
    B.plat(3,{gap:2.2,dy:1.4,kind:'ledge',w:4}).apples(1);                                                      // 13.0
    B.turn('W',{gap:2.2,dy:1.2,size:7});                                                                        // 14.2
    // ---- floor 2 (west): blade, fire jet
    B.plat(20,{kind:'ledge',w:5}); B.blade(-15,{phase:.4}); B.fire(-7,{phase:0}); B.apples(3);                  // 14.2
    B.plat(3,{gap:2.4,dy:1.2,kind:'ledge',w:4});                                                                // 15.4 footing
    B.lift(3,{gap:2.2,rise:3.6,spd:1.7});                                                                       // -> 19.0
    B.turn('N',{gap:2.2,dy:.4,size:7}); B.cp();                                                                 // 19.4 CP2
    // optional: a basalt shelf behind the pad with the golden apple (double jump)
    B.branch(B=>{ B.c.lat=0; B.plat(3,{gap:2.4,dy:3.2,kind:'ledge',w:3,off:-5.2,apples:false}); B.relic(-1.5,{off:-5.2}); });
    // ---- a lift straight up the shaft
    B.lift(3,{gap:2.2,rise:3.6,spd:1.7,phase:.5});                                                              // -> 23.0
    B.turn('E',{gap:2.2,dy:.4,size:7});                                                                         // 23.4
    // ---- floor 3 (east): two blades out of step
    B.plat(22,{kind:'ledge',w:5}); B.blade(-17,{phase:0}); B.blade(-6,{phase:1.6}); B.apples(4);               // 23.4
    B.plat(4,{gap:2.4,dy:1.2,kind:'ledge',w:4}).apples(1);                                                      // 24.6
    B.lift(3,{gap:2.4,rise:3.6,spd:1.7});                                                                       // -> 28.2
    B.turn('N',{gap:2.2,dy:.4,size:7}); B.cp();                                                                 // 28.6 CP3
    B.turn('W',{gap:2.2,dy:1.4,size:7});                                                                        // 30.0
    // ---- floor 4 (west): a blade, the last lift
    B.plat(11,{kind:'ledge',w:5}); B.blade(-5.5,{phase:.8}); B.apples(2);                                       // 30.0
    B.lift(3,{gap:2.2,rise:3.6,spd:1.7});                                                                       // -> 33.6
    B.turn('N',{gap:2.2,dy:.4,size:7}); B.cp();                                                                 // 34.0 CP4
    // ---- the vent at the top
    B.plat(8,{kind:'pad',w:6}); B.geyser(-2.6,{period:2.8,pow:19,color:0xffb080});                              // 34.0
    B.plat(6,{gap:1.2,dy:4.4,kind:'ledge',w:6}).apples(2);                                                      // 38.4
    B.plat(14,{gap:2.4,dy:.6,kind:'pad',w:10}).apples(5); B.goal(-6);                                           // 39.0
  },
});
