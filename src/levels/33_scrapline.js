// 3-3 Scrapline Gauntlet — signature: CANNONS. Stand in a barrel and it fires you over the scrapyard's big gaps.
// Shape: island hopping heading NORTH (camera behind), barrel shots between the scrap islands, one side-on press line.
// intro: one short shot onto a wide island / develop: shots onto islands with falling rivets and a press / twist: barrel to
// barrel, two shots in a row climbing / conclude: the long shot onto the finish deck. Secondary: crushers, falling scrap.
LVX.level('3-3',{name:'3-3 Scrapline Gauntlet',sub:'Ride the barrels over the scrapyard',theme:'factory',sky:['#8a9ab0','#2a3040'],fog:0x7a8494,fogN:55,fogF:180,amb:.58},{
  theme:'factory', mood:{top:0x2a2030,hor:0xc86a3a,sun:0xff8a50,fog:0x5a3a30,light:.75,tint:0xff8a50}, hint:'3-3 Scrapline Gauntlet — step into a barrel and it fires you across the gap!',
  build(B){
    // ---- A: the yard gate, the first barrel
    B.start(0,1,-2,'N',{w:7});
    B.plat(12,{kind:'metal',w:8}).apples(4);                                                                    // y 1
    B.plat(10,{gap:2.4,dy:.6,kind:'metal',w:6}).apples(2); B.cannon(-2.5,{dist:12});                          // 1.6 first shot
    B.plat(12,{gap:7.5,kind:'metal',w:8,apples:false}).apples(3); B.walker(-5.5,-1,{model:'boltbot',spd:1.8});
    B.plat(10,{gap:2.4,dy:.6,kind:'metal',w:6}); B.dropper(-6.5,{look:'rivet',period:3.4}); B.dropper(-3,{look:'rivet',period:3.4,phase:1.7}); B.apples(2);   // 2.2
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:8}); B.cp(-5.5); B.cannon(-2.5,{dist:15,dy:1.6});                    // 2.6 CP1, shot up
    // ---- B: island to island: a press, bolt-bots, falling rivets
    B.plat(12,{gap:10.5,dy:1.6,kind:'metal',w:7,apples:false}).apples(2); B.crusher(-6,{phase:0}); B.cannon(-2,{dist:14});   // 4.2
    B.plat(12,{gap:10,kind:'metal',w:7,apples:false}).apples(2); B.walker(-5,-1,{model:'boltbot',spd:1.6});                 // 4.2
    B.plat(8,{gap:2.4,dy:-.6,kind:'metal',w:6}); B.cannon(-2.5,{dist:13,dy:1.2});                                            // 3.6
    B.plat(12,{gap:8.5,dy:1.2,kind:'metal',w:7,apples:false}).apples(2); B.dropper(-8,{look:'rivet',period:3.2}); B.dropper(-4.5,{look:'rivet',period:3.2,phase:1.6}); B.walker(-3,-1,{model:'boltbot',spd:1.4});   // 4.8
    B.plat(10,{gap:2.4,kind:'pad',w:8}).apples(2).crate('mystery',-5,{off:2.5}); B.cp(-3);                     // 4.8 CP2
    // optional: a barrel off the west side of the pad fires you to a scrap ledge with the golden apple
    B.branch(B=>{ B.c.z+=5.5; B.dir('W'); B.c.lat=0; B.cannon(2.8,{dist:12,dy:1.2}); B.plat(4,{gap:12.8,dy:1.2,kind:'metal',w:4,apples:false}); B.relic(-2); B.apples(2,{h:.4}); });
    // ---- C: the press line (side view, east): presses, a belt under falling scrap, a buzz-drone
    B.turn('E',{gap:2.2,dy:.4,size:7});                                                                        // 5.2
    B.plat(14,{kind:'metal',w:5}); B.crusher(-10,{phase:0}); B.crusher(-4.5,{phase:1.7}); B.apples(3);
    B.belt(10,{gap:2.4,dy:.6,way:'against',spd:3,w:5}); B.dropper(-5,{look:'rivet',period:3}); B.apples(2);   // 5.8
    B.plat(9,{gap:2.4,dy:.6,kind:'metal',w:5}).apples(2); B.shooter(-1.2,{model:'buzzdrone',h:1.6,period:3.2}); // 6.4
    B.turn('N',{gap:2.2,dy:.4,size:7}); B.cp();                                                                 // 6.8 CP3
    // ---- D: barrel to barrel, climbing
    B.plat(8,{kind:'metal',w:6}); B.cannon(-2.5,{dist:13,dy:2});                                               // 6.8
    B.plat(8,{gap:8.5,dy:2,kind:'metal',w:6,apples:false}); B.cannon(-2.5,{dist:14,dy:1.2});                  // 8.8 land, walk 2.5 m, shot again
    B.plat(12,{gap:9.5,dy:1.2,kind:'metal',w:7,apples:false}); B.dropper(-8.5,{look:'rivet',period:3}); B.crusher(-4,{phase:.8}); B.apples(2);   // 10
    B.belt(10,{gap:2.4,way:'against',spd:3,w:5}); B.crusher(-5,{phase:1.2}); B.apples(2);                                   // 10
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:8}).apples(2); B.cp(-5.5); B.cannon(-2.5,{dist:17,dy:2.4});         // 10.4 CP4
    // ---- E: the long shot onto the finish deck
    B.plat(14,{gap:12.5,dy:2.4,kind:'metal',w:10,apples:false}).apples(5); B.goal(-6);                        // 12.8
  },
});
