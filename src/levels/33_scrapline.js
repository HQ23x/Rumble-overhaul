// 3-3 Scrapline Gauntlet — signature: ENERGY PLATFORMS that blink on and off + falling rivets. The factory exam.
// intro: two blinking platforms over a safe floor / develop: blinking platforms in a rhythm, rivets falling on the walkway /
// twist: blinking platforms + presses + a drone / conclude: the scrap bridge collapses behind you.
LVX.level('3-3',{name:'3-3 Scrapline Gauntlet',sub:'Count the beat, cross on the blink',theme:'factory',sky:['#8a9ab0','#2a3040'],fog:0x7a8494,fogN:55,fogF:180,amb:.58},{
  theme:'factory', mood:{top:0x2a2030,hor:0xc86a3a,sun:0xff8a50,fog:0x5a3a30,light:.75,tint:0xff8a50}, hint:'3-3 Scrapline Gauntlet — the blue platforms blink. Jump when they light up!',
  build(B){
    // ---- A: the scrap yard (east)
    B.start(0,0,-2,'E',{w:6});
    B.plat(10,{kind:'metal',w:7}).apples(3);
    B.phase(3,{gap:2.4,period:3.2,on:2.2,phase:0,w:3});
    B.phase(3,{gap:2.4,period:3.2,on:2.2,phase:-1.1,w:3});
    B.plat(12,{gap:2.4,dy:.6,kind:'metal',w:5}); B.dropper(-8,{look:'rivet',period:3.4}); B.dropper(-4,{look:'rivet',period:3.4,phase:1.7}); B.apples(3);
    B.plat(10,{gap:2.6,dy:.4,kind:'metal',w:7}); B.walker(-8,-2,{model:'boltbot',spd:2.2}); B.cp(-3);                          // CP1
    // ---- B: north over the shredder: a run of blinking platforms
    B.turn('N',{gap:2.2,dy:.6,size:7});
    B.phase(3,{gap:2.4,period:3,on:2,phase:0,w:3});
    B.phase(3,{gap:2.4,period:3,on:2,phase:-1,w:3,off:1});
    B.phase(3,{gap:2.4,period:3,on:2,phase:-2,w:3});
    B.plat(6,{gap:2.4,dy:.6,kind:'metal',w:5}); B.shooter(-2,{model:'buzzdrone',h:1.6,period:3});
    B.belt(10,{gap:2.4,way:'against',spd:3,w:5}); B.dropper(-5,{look:'rivet',period:3}); B.apples(3);
    B.plat(9,{gap:2.4,dy:.6,kind:'metal',w:8}).crate('mystery',-4,{off:2.5}); B.cp(-3);                                    // CP2
    // ---- C: east along the press line
    B.turn('E',{gap:2.2,size:7});
    B.plat(14,{kind:'metal',w:5}); B.crusher(-10,{phase:0}); B.crusher(-5,{phase:1.7}); B.apples(3);
    B.phase(3,{gap:2.4,period:3.2,on:2,phase:0,w:3});
    B.phase(3,{gap:2.4,dy:.6,period:3.2,on:2,phase:-1,w:3});
    B.plat(3,{gap:2.4,kind:'metal',w:3});                                   // solid footing: never wait for a gear on a blinking tile
    B.orbit(3,{gap:2.6,r:2.4,spd:.9,w:3});
    B.plat(12,{gap:2.6,dy:.4,kind:'metal',w:7}); B.walker(-8,-5,{model:'boltbot',armored:true,spd:1.7}); B.cp(-2.5);          // CP3
    // optional: the golden apple on a blinking stack behind the pad
    B.branch(B=>{ B.phase(3,{gap:-7,dy:2.2,period:3,on:2,w:3,off:-6,apples:false}); B.phase(3,{gap:.5,dy:1.6,period:3,on:2,phase:-1,w:3,off:-6,apples:false}); B.relic(-1.5,{off:-6}); });
    // ---- D: north: blinking platforms with presses and rivets together
    B.turn('N',{gap:2.2,dy:.6,size:7});
    B.plat(10,{kind:'metal',w:5}); B.dropper(-7,{look:'rivet',period:3.2}); B.dropper(-3,{look:'rivet',period:3.2,phase:1.6}); B.apples(2);
    B.phase(3,{gap:2.4,period:2.8,on:1.9,phase:0,w:3});
    B.phase(3,{gap:2.4,period:2.8,on:1.9,phase:-.95,w:3,off:-1});
    B.plat(5,{gap:2.4,dy:.6,kind:'metal',w:5}); B.bat(1.4,2.4,{model:'puffmoth'});
    B.plat(9,{gap:2.6,dy:.4,kind:'metal',w:8}).apples(2); B.cp(-3);                                                          // CP4
    // ---- E: west over the scrap bridge, it collapses behind you
    B.turn('W',{gap:2.2,size:7});
    B.plat(4,{kind:'metal',w:5});
    B.bridge(30,{gap:.4,gaps:[7,8,16,23],speed:5.6,delay:.8}); B.apples(5);
    B.plat(14,{gap:.6,dy:0,kind:'metal',w:10}).apples(6); B.goal(-6);
  },
});
