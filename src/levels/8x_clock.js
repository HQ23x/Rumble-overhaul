// World 8 — Clockwork City
// 8-1 Rooftop Run — signature: STEAM VENTS on the rooftops. Vents puff on a beat and blast you up to the higher roofs;
// on the two short alleys north the vents blow sideways. Diving drones guard the long roofs.
// Shape: a long side-scroller east over the city (two short north alleys).
// intro: one vent up a roof / develop: a drone, a vent up to a pad, side vents in the alley / twist: two chimney vents in a row,
// out of step / conclude: a drop over the last roofs, one more vent, the clock square.
LVX.level('8-1',{name:'8-1 Rooftop Run',sub:'Ride the steam across the skyline',theme:'clock',sky:['#ffb878','#6a4a6a'],fog:0xc8a888,fogN:70,fogF:220,amb:.7},{
  theme:'clock', mood:{top:0x4a6aa0,hor:0xffc8a0,sun:0xffe0b0,fog:0xc8b0a8,light:1.0,tint:0xffe8d0}, hint:'8-1 Rooftop Run — the steam vents puff on a beat: stand on one as it blows to reach the higher roofs!',
  build(B){
    const ST=0xf4f0ff;
    // ---- A: first roofs, first vent
    B.start(0,0,-2,'E',{w:6});
    B.plat(14,{kind:'brick',w:7}).apples(4);
    B.plat(8,{gap:2.6,dy:.4,kind:'brick',w:6}); B.geyser(-2.6,{period:3,pow:19,color:ST});
    B.plat(10,{gap:1.2,dy:4.4,kind:'brick',w:6}).apples(2); B.walker(-5,-1.5,{model:'drone',spd:1.8});
    B.plat(9,{gap:2.6,dy:-1.6,kind:'brick',w:7}); B.cp(-3);                                                                  // CP1
    // ---- B: a diving drone over a long roof, one loose slate, a vent up to a square
    B.plat(14,{gap:2.6,dy:-.8,kind:'brick',w:6}).apples(3); B.diver(-7,{model:'drone'});
    B.crumble(3,{gap:2.6,w:4});
    B.plat(8,{gap:2.6,dy:.4,kind:'brick',w:6}); B.geyser(-2.6,{period:2.8,pow:19,color:ST});
    B.plat(9,{gap:1.2,dy:4.4,kind:'brick',w:7}).crate('mystery',-6,{off:0}); B.cp(-3);                                      // CP2
    // ---- alley north: vents across the lane blow you sideways
    B.turn('N',{gap:2.2,size:7});
    B.plat(14,{kind:'brick',w:6}).apples(3); B.push(-10,{toward:1,force:9,phase:0,color:ST}); B.push(-4.5,{toward:-1,force:9,phase:1.6,color:ST});
    B.turn('E',{gap:2.2,dy:.4,size:7}); B.cp(-2);                                                                             // CP3
    // optional: a water tower roof behind the square with the golden apple
    B.branch(B=>{ B.plat(3,{gap:-9,dy:3.2,kind:'brick',w:3,off:-5.5,apples:false}); B.relic(-1.5,{off:-5.5}); });
    // ---- C: the chimney stack (twist): two vents in a row, out of step
    B.plat(5,{gap:2.6,kind:'brick',w:4}); B.geyser(-1.5,{period:3,pow:19,color:ST});
    B.plat(5,{gap:1.2,dy:4.4,kind:'brick',w:4}); B.geyser(-1.5,{period:3,phase:1.5,pow:19,color:ST});
    B.plat(9,{gap:1.2,dy:4.4,kind:'brick',w:6}).apples(2); B.walker(-4,-1.2,{model:'drone',spd:1.8});
    B.plat(14,{gap:2.6,dy:-3.2,kind:'brick',w:6}).apples(3); B.diver(-7,{model:'drone'});
    B.plat(9,{gap:2.6,dy:-.8,kind:'brick',w:7}); B.cp(-3);                                                                   // CP4
    // ---- the second alley north, one vent
    B.turn('N',{gap:2.2,size:7});
    B.plat(10,{kind:'brick',w:6}).apples(2); B.push(-5,{toward:1,force:9,phase:.8,color:ST});
    B.turn('E',{gap:2.2,size:7});
    // ---- D: the clock square
    B.plat(8,{gap:2.6,kind:'brick',w:6}); B.geyser(-2.6,{period:2.8,pow:19,color:ST});
    B.plat(6,{gap:1.2,dy:4.4,kind:'brick',w:5}).apples(2);
    B.plat(14,{gap:2.6,dy:-1.2,kind:'brick',w:10}).apples(5); B.goal(-6);
  },
});

// 8-2 Gear Tower — signature: ORBITING GEAR PLATFORMS. Ride the teeth of the big wheels up the inside of a clock tower.
// Shape: a vertical tower: short east/west legs that each climb 6 m on the gears, a short step north between legs.
// intro: one slow gear between floors / develop: gear + lift, a drone on the floors / twist: two gears back to back
// (jump from tooth to tooth) / conclude: the fast gears under the clock face.
LVX.level('8-2',{name:'8-2 Gear Tower',sub:'Ride the wheels to the top',theme:'clock',sky:['#d8a070','#4a3a5a'],fog:0xa88870,fogN:60,fogF:200,amb:.66},{
  theme:'clock', hint:'8-2 Gear Tower — hop on a gear platform when it is low and jump off near the top!',
  build(B){
    const GL=0xffd070;
    B.start(0,0,-2,'N',{w:6});
    B.plat(10,{kind:'brick',w:8}).apples(3);
    // ---- floor 1 (east): the first gears
    B.turn('E',{gap:2.2,size:8});
    B.plat(5,{kind:'brick',w:5}).apples(2);
    B.orbit(3,{gap:2.6,r:2.4,spd:.75,w:3,glow:GL});
    B.plat(5,{gap:2.6,dy:.4,kind:'brick',w:5}).apples(1);
    B.orbit(3,{gap:2.6,r:2.6,spd:.8,w:3,glow:GL});
    B.turn('N',{gap:2.6,dy:.4,size:7}); B.cp(-3);                                                                             // CP1
    B.plat(4,{gap:2.2,dy:1.2,kind:'brick',w:5});
    // ---- floor 2 (west): a lift, a drone, a gear
    B.turn('W',{gap:2.2,dy:.8,size:7});
    B.lift(3,{gap:2.4,rise:3.6,spd:1.2,glow:GL});
    B.plat(7,{gap:2.4,dy:.2,kind:'brick',w:5}); B.walker(-3.5,-1.2,{model:'drone',spd:1.6});
    B.orbit(3,{gap:2.6,r:2.4,spd:.85,w:3,glow:GL});
    B.turn('N',{gap:2.6,dy:.4,size:7}).crate('mystery',null,{off:-2.4}); B.cp(-3);                                             // CP2
    B.plat(4,{gap:2.2,dy:1.2,kind:'brick',w:5});
    // ---- floor 3 (east): two gears back to back (the twist)
    B.turn('E',{gap:2.2,dy:.8,size:7});
    B.plat(4,{kind:'brick',w:5}).apples(2);
    B.orbit(3,{gap:2.6,r:2.6,spd:.85,w:3,glow:GL});
    B.orbit(3,{gap:2.6,r:2.4,spd:.9,phase:1.5,w:3,glow:GL});
    B.plat(10,{gap:2.6,dy:.4,kind:'brick',w:5}).apples(2); B.blade(-5,{phase:0,color:0xb8946a});
    B.turn('N',{gap:2.4,size:7}); B.cp(-3);                                                                                   // CP3
    // optional: a gear up to a ledge behind the landing with the golden apple
    B.branch(B=>{ B.plat(3,{gap:-9,dy:3.2,kind:'brick',w:3,off:-5.5,apples:false}); B.relic(-1.5,{off:-5.5}); });
    B.plat(4,{gap:2.2,dy:1.2,kind:'brick',w:5});
    // ---- floor 4 (west): fast gears under the clock face
    B.turn('W',{gap:2.2,dy:.8,size:7});
    B.orbit(3,{gap:2.6,r:2.4,spd:1.0,w:3,glow:GL});
    B.plat(6,{gap:2.6,dy:.4,kind:'brick',w:5}).apples(2); B.diver(-3,{model:'drone'});
    B.orbit(3,{gap:2.6,r:2.6,spd:1.0,phase:.8,w:3,glow:GL});
    B.plat(14,{gap:2.6,dy:.4,kind:'brick',w:10}).apples(5); B.goal(-6);
  },
});

// 8-3 Neon Clockworks — the world finale: SWEEPERS (the steel blades can't be spun, the wooden beams can) and crushers,
// with the world's gears, steam vents, drones and neon blink-plates in between.
// Shape: a behind-camera gauntlet north through the works, then a side-on final stretch east to the clock face.
LVX.level('8-3',{name:'8-3 Neon Clockworks',sub:'Keep time with the city',theme:'clock',sky:['#3a2a5a','#ff7ab0'],fog:0x5a3a6a,fogN:50,fogF:190,amb:.6},{
  theme:'clock', mood:{top:0x120a2a,hor:0x6a2a7a,bot:0x2a1238,sun:0xff7ad0,stars:1,fog:0x3a1a4a,light:.55,tint:0xb08aff,amb:0x6a4aa0}, hint:'8-3 Neon Clockworks — jump the sweeping bars as they come round. Steel blades can\'t be spun!',
  build(B){
    const NE=0xff5ad0;
    // ---- A: the gauntlet begins (behind view): a wooden beam sweeper, neon blink-plates
    B.start(0,0,-2,'N',{w:7});
    B.plat(12,{kind:'brick',w:7}).apples(4);
    B.plat(13,{gap:2.2,dy:.6,kind:'brick',w:6}); B.sweeper(-6.5,{look:'beam',spd:1.3,r:2.6}); B.apples(2);
    B.phase(3,{gap:2.4,period:3,on:2,w:3,glow:NE});
    B.phase(3,{gap:2.4,period:3,on:2,phase:-1,w:3,off:1,glow:NE});
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:8}); B.walker(-8,-5.5,{model:'drone',spd:1.6}); B.cp(-2.5);                         // CP1
    // ---- B: crushers, a gear, the hall of blades
    B.plat(14,{gap:2.4,kind:'brick',w:5}); B.crusher(-10,{phase:0}); B.crusher(-5,{phase:1.7}); B.apples(3);
    B.orbit(3,{gap:2.6,r:2.4,spd:.9,w:3,glow:NE});
    B.plat(25,{gap:2.6,dy:.4,kind:'brick',w:6}); B.sweeper(-18,{look:'blade',spd:1.5,r:2.6}); B.sweeper(-6.5,{look:'blade',spd:1.5,phase:1.6,r:2.6}); B.apples(4);
    B.plat(9,{gap:2.4,kind:'pad',w:8}).crate('mystery',-5,{off:-2.5}); B.cp(-3);                                             // CP2
    // ---- C: steam up, a drone, blink-plates
    B.plat(8,{gap:2.4,kind:'brick',w:5}); B.geyser(-2.6,{period:3,pow:19,color:NE});
    B.plat(12,{gap:1.2,dy:4.4,kind:'brick',w:6}).apples(3); B.diver(-5,{model:'drone'});
    B.phase(3,{gap:2.4,period:2.8,on:1.9,w:3,glow:NE});
    B.phase(3,{gap:2.4,period:2.8,on:1.9,phase:-.95,w:3,off:-1,glow:NE});
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:8}).apples(2); B.cp(-3);                                                             // CP3
    B.branch(B=>{ B.phase(3,{gap:-7,dy:2.2,period:3,on:2,w:3,off:-6,apples:false,glow:NE}); B.phase(3,{gap:.6,dy:1.8,period:3,on:2,phase:-1,w:3,off:-6,apples:false,glow:NE}); B.relic(-1.5,{off:-6}); });
    // ---- D: side-on final stretch east: crushers, a steel blade, a gear, a fast beam, the clock face
    B.turn('E',{gap:2.2,size:8});
    B.plat(14,{gap:2.4,kind:'brick',w:5}); B.crusher(-10,{phase:.3}); B.crusher(-5,{phase:1.9}); B.apples(3);
    B.plat(16,{gap:2.6,dy:.4,kind:'brick',w:5}); B.sweeper(-8,{look:'blade',spd:1.6,r:2.4}); B.apples(3);
    B.orbit(3,{gap:2.6,r:2.4,spd:.95,w:3,glow:NE});
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:7}); B.cp(-3);                                                                       // CP4
    B.plat(13,{gap:2.4,kind:'brick',w:6}); B.sweeper(-6.5,{look:'beam',spd:1.9,r:2.6}); B.apples(2);
    B.plat(14,{gap:2.6,dy:.4,kind:'brick',w:10}).apples(5); B.goal(-6);
  },
});
