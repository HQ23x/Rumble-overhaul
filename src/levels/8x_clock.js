// World 8 — Clockwork City
// 8-1 Rooftop Run — signature: AWNINGS that bounce you between rooftops, a long side-on run over the city.
LVX.level('8-1',{name:'8-1 Rooftop Run',sub:'Bounce across the skyline',theme:'clock',sky:['#ffb878','#6a4a6a'],fog:0xc8a888,fogN:70,fogF:220,amb:.7},{
  theme:'clock', mood:{top:0x4a6aa0,hor:0xffc8a0,sun:0xffe0b0,fog:0xc8b0a8,light:1.0,tint:0xffe8d0}, hint:'8-1 Rooftop Run — bounce on the striped awnings to reach the higher roofs!',
  build(B){
    B.start(0,0,-2,'E',{w:6});
    B.plat(14,{kind:'brick',w:7}).apples(4);
    B.plat(8,{gap:2.6,kind:'brick',w:6}); B.spring(-2,{pow:19});
    B.plat(10,{gap:1,dy:4.4,kind:'brick',w:6}).apples(3); B.walker(-8,-2,{model:'drone',spd:2});
    B.crumble(3,{gap:2.6,w:4});
    B.plat(9,{gap:2.6,dy:.4,kind:'brick',w:7}); B.cp(-3);                                                                    // CP1
    B.plat(12,{gap:2.8,dy:-.6,kind:'brick',w:5}); B.push(-6,{force:8,phase:0,color:0xffffff}); B.apples(3);
    B.plat(8,{gap:2.6,dy:.4,kind:'brick',w:6}); B.spring(-2,{pow:19});
    B.plat(6,{gap:1,dy:4.4,kind:'brick',w:5}).apples(2); B.diver(-3,{model:'owl'});
    B.plat(10,{gap:2.8,dy:-1.2,kind:'brick',w:7}).crate('mystery',-5,{off:-2}); B.cp(-3);                                   // CP2
    B.turn('N',{gap:2.2,size:7});
    B.crumble(3,{gap:2.4,w:4});
    B.crumble(3,{gap:2.4,dy:.4,w:4});
    B.plat(10,{gap:2.4,dy:.4,kind:'brick',w:5}); B.walker(-9,-5,{model:'drone',spd:2.2}); B.apples(3);
    B.mover(4,{gap:2.6,amp:2.4,spd:1.0,w:4,glow:0xffd070});
    B.plat(9,{gap:2.6,dy:.4,kind:'brick',w:8}); B.cp(-3);                                                                    // CP3
    B.branch(B=>{ B.c.lat=-2.8; B.spring(-6.5,{pow:19}); B.plat(3,{gap:-8,dy:4.6,kind:'brick',w:3,off:-7,apples:false}); B.relic(-1.5,{off:-7}); });
    B.turn('E',{gap:2.2,size:7});
    B.plat(14,{kind:'brick',w:5}); B.push(-9,{force:8.5,phase:.4,color:0xffffff}); B.push(-4,{force:8.5,phase:2,color:0xffffff}); B.apples(3);
    B.plat(8,{gap:2.6,dy:.4,kind:'brick',w:6}); B.spring(-2,{pow:19});
    B.plat(6,{gap:1,dy:4.4,kind:'brick',w:5}).apples(2);
    B.plat(9,{gap:2.8,dy:-.6,kind:'brick',w:7}).apples(2); B.cp(-3);                                                         // CP4
    B.crumble(3,{gap:2.6,w:4}); B.bat(1.4,2.4,{model:'puffmoth'});
    B.plat(9,{gap:2.6,dy:.4,kind:'brick',w:7}).apples(2); B.cp(-3);                                                        // CP5
    // ---- E: north over the last roofs: gusts on a long roof, an awning up, crumbling slates
    B.turn('N',{gap:2.2,size:7});
    B.plat(14,{kind:'brick',w:5}); B.push(-9,{force:8.5,phase:0,color:0xffffff}); B.push(-4,{force:8.5,phase:1.6,color:0xffffff}); B.apples(3);
    B.plat(8,{gap:2.6,dy:.4,kind:'brick',w:6}); B.spring(-2,{pow:19});
    B.plat(6,{gap:1,dy:4.4,kind:'brick',w:5}).apples(2); B.diver(-3,{model:'owl'});
    B.crumble(3,{gap:2.6,w:4});
    B.plat(14,{gap:2.6,dy:.4,kind:'brick',w:10}).apples(6); B.goal(-6);
  },
});

// 8-2 Gear Tower — signature: GEARS: platforms on turning wheels carry you round and up a clock tower.
LVX.level('8-2',{name:'8-2 Gear Tower',sub:'Ride the wheels to the top',theme:'clock',sky:['#d8a070','#4a3a5a'],fog:0xa88870,fogN:60,fogF:200,amb:.66},{
  theme:'clock', hint:'8-2 Gear Tower — hop on a gear platform low and jump off at the top!',
  build(B){
    B.start(0,0,-2,'N',{w:6});
    B.plat(12,{kind:'brick',w:8}).apples(4);
    B.orbit(3,{gap:2.6,r:2.4,spd:.8,w:3,glow:0xffd070});
    B.plat(10,{gap:2.6,dy:.4,kind:'brick',w:8}); B.walker(-8,-2,{model:'drone',spd:2}); B.cp(-3);                             // CP1
    B.turn('E',{gap:2.2,size:8});
    B.plat(6,{kind:'brick',w:5}).apples(2);
    B.orbit(3,{gap:2.6,r:2.4,spd:.85,w:3,glow:0xffd070});
    B.plat(5,{gap:2.6,dy:.4,kind:'brick',w:5});
    B.lift(3,{gap:2.4,rise:3.6,spd:1.2,glow:0xffd070});
    B.plat(10,{gap:2.4,dy:.2,kind:'brick',w:7}).crate('mystery',-5,{off:-2}); B.cp(-3);                                      // CP2
    B.turn('N',{gap:2.2,size:7});
    B.plat(4,{dy:1,kind:'brick',w:5});
    B.turn('W',{gap:2,dy:.6,size:7});
    B.orbit(3,{gap:2.6,r:2.4,spd:.9,w:3,glow:0xffd070});
    B.plat(10,{gap:2.6,dy:.4,kind:'brick',w:5}); B.blade(-5,{phase:0,color:0xb8946a}); B.apples(2);
    B.mover(4,{gap:2.6,amp:2.4,spd:1.1,w:4,glow:0xffd070});
    B.plat(9,{gap:2.6,dy:.4,kind:'brick',w:7}); B.walker(-7,-2,{model:'drone',spd:2.2}); B.cp(-3);                            // CP3
    B.branch(B=>{ B.plat(4,{gap:-11,dy:3.2,kind:'brick',w:3,off:-6,apples:false}); B.relic(-2,{off:-6}); });
    B.turn('N',{gap:2.2,size:7});
    B.plat(4,{dy:1,kind:'brick',w:5});
    B.turn('E',{gap:2,dy:.6,size:7});
    B.orbit(3,{gap:2.6,r:2.6,spd:.85,w:3,glow:0xffd070});
    B.orbit(3,{gap:2.6,r:2.4,spd:.9,phase:1.5,w:3,glow:0xffd070});
    B.plat(9,{gap:2.6,dy:.4,kind:'brick',w:7}).apples(2); B.cp(-3);                                                          // CP4
    B.turn('N',{gap:2.2,size:7});
    B.lift(3,{gap:2.4,rise:3.6,spd:1.3,glow:0xffd070});
    B.plat(14,{gap:2.4,dy:.2,kind:'brick',w:10}).apples(6); B.goal(-6);
  },
});

// 8-3 Neon Clockworks — signature: everything moves to the CLOCK: blinking neon platforms, pendulums and timed switches.
LVX.level('8-3',{name:'8-3 Neon Clockworks',sub:'Keep time with the city',theme:'clock',sky:['#3a2a5a','#ff7ab0'],fog:0x5a3a6a,fogN:50,fogF:190,amb:.6},{
  theme:'clock', mood:{top:0x120a2a,hor:0x6a2a7a,bot:0x2a1238,sun:0xff7ad0,stars:1,fog:0x3a1a4a,light:.55,tint:0xb08aff,amb:0x6a4aa0}, hint:'8-3 Neon Clockworks — everything ticks in time. Watch the rhythm, then go!',
  build(B){
    const NE=0xff5ad0;
    B.start(0,0,-2,'E',{w:6});
    B.plat(12,{kind:'brick',w:7}).apples(4);
    B.phase(3,{gap:2.4,period:3,on:2,w:3,glow:NE});
    B.phase(3,{gap:2.4,period:3,on:2,phase:-1,w:3,glow:NE});
    B.plat(20,{gap:2.4,dy:.4,kind:'brick',w:5}); B.blade(-15,{phase:0,color:0xb8946a}); B.blade(-5,{phase:1.3,color:0xb8946a}); B.apples(3);
    B.plat(9,{gap:2.6,dy:.4,kind:'brick',w:7}); B.walker(-7,-2,{model:'drone',spd:2.2}); B.cp(-3);                            // CP1
    B.turn('N',{gap:2.2,size:7});
    B.plat(6,{kind:'brick',w:5}); B.button(-2,'a',{dur:7,color:NE});
    B.timed(3,'a',{gap:2.4,w:3,glow:NE});
    B.timed(3,'a',{gap:2.4,dy:.4,w:3,off:1,glow:NE});
    B.timed(3,'a',{gap:2.4,dy:.4,w:3,glow:NE});
    B.plat(10,{gap:2.4,dy:.4,kind:'brick',w:8}).crate('mystery',-5,{off:2.5}); B.cp(-3);                                      // CP2
    B.turn('E',{gap:2.2,size:7});
    B.plat(14,{kind:'brick',w:5}); B.crusher(-10,{phase:0}); B.crusher(-5,{phase:1.7}); B.apples(3);
    B.orbit(3,{gap:2.6,r:2.4,spd:.9,w:3,glow:NE});
    B.phase(3,{gap:2.6,period:2.8,on:1.9,w:3,glow:NE});
    B.plat(9,{gap:2.4,dy:.4,kind:'brick',w:7}); B.walker(-7,-2,{model:'drone',spd:2.4}); B.cp(-3);                            // CP3
    B.branch(B=>{ B.phase(3,{gap:-7,dy:2.2,period:3,on:2,w:3,off:-6,apples:false,glow:NE}); B.phase(3,{gap:.6,dy:1.8,period:3,on:2,phase:-1,w:3,off:-6,apples:false,glow:NE}); B.relic(-1.5,{off:-6}); });
    B.turn('N',{gap:2.2,size:7});
    B.phase(3,{gap:2.4,period:2.8,on:1.9,w:3,glow:NE});
    B.phase(3,{gap:2.4,period:2.8,on:1.9,phase:-.95,w:3,off:-1,glow:NE});
    B.plat(14,{gap:2.4,dy:.4,kind:'brick',w:5}); B.blade(-9,{phase:.5,color:0xb8946a}); B.spikes(-2.5,2,{phase:1}); B.apples(3);
    B.plat(9,{gap:2.6,dy:.4,kind:'brick',w:8}).apples(2); B.cp(-3);                                                          // CP4
    B.turn('W',{gap:2.2,size:7});
    B.plat(5,{kind:'brick',w:5}); B.button(-2,'b',{dur:6,color:NE});
    B.timed(3,'b',{gap:2.4,w:3,glow:NE});
    B.timed(3,'b',{gap:2.4,dy:.4,w:3,glow:NE});
    B.plat(9,{gap:2.4,dy:.4,kind:'brick',w:7}).apples(2); B.cp(-3);                                                        // CP5
    // ---- F: north: everything at once — neon blinks, a crusher roof, a gear, then the clock face
    B.turn('N',{gap:2.2,size:7});
    B.phase(3,{gap:2.4,period:2.6,on:1.8,w:3,glow:NE});
    B.phase(3,{gap:2.4,period:2.6,on:1.8,phase:-.9,w:3,off:1,glow:NE});
    B.plat(12,{gap:2.4,dy:.4,kind:'brick',w:5}); B.crusher(-8,{phase:.3}); B.crusher(-3.5,{phase:1.9}); B.apples(3);
    B.orbit(3,{gap:2.6,r:2.4,spd:.95,w:3,glow:NE});
    B.plat(14,{gap:2.6,dy:.4,kind:'brick',w:10}).apples(6); B.goal(-6);
  },
});
