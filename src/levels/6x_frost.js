// World 6 — Frost Peaks
// 6-1 Snowstep Cliffs — signature: SLIPPERY ICE + WIND GUSTS on narrow cliff ledges.
// Shape: a side-scroller climbing EAST along the cliff face (rising all the way), with short north steps up the rock.
// intro: an ice sheet, a gust on safe ground, one gust over a short gap / develop: ice ledges with head winds over the gaps,
// a side gust on a north step / twist: a long ice sheet where the gust slides you back, gusts over ice-to-ice jumps /
// conclude: the wind drops on the ridge, the hut.
LVX.level('6-1',{name:'6-1 Snowstep Cliffs',sub:'Ice underfoot, wind in your face',theme:'frost',sky:['#a8d8ff','#f0f8ff'],fog:0xdce8f4,fogN:70,fogF:210,amb:.82},{
  theme:'frost', mood:{hor:0xfff0d8,sun:0xffe0b0,tint:0xfff0e0,light:1.05}, hint:'6-1 Snowstep Cliffs — ice is slippery and the wind gusts: jump between the gusts!',
  build(B){
    const W={kind:'wind',color:0xffffff};
    // ---- A: onto the cliff (east): first ice, first gust
    B.start(0,0,-2,'E',{w:5});
    B.plat(12,{kind:'pad',w:7}).apples(4);
    B.plat(10,{gap:2.2,dy:.6,kind:'ice',slick:true,w:4}).apples(3);
    B.plat(9,{gap:2.4,dy:.8,kind:'ledge',w:4}); B.push(-4.5,Object.assign({head:true,force:7},W)); B.apples(2);       // a gust on safe ground
    B.push(1.2,Object.assign({gap:true,head:true,force:9,phase:1},W));                                                  // ... then over a gap
    B.plat(12,{gap:2.4,dy:.6,kind:'pad',w:7}); B.walker(-8,-5,{model:'penguin',spd:2.4}); B.cp(-2.5);                  // CP1
    // ---- B: a north step (side gust), then ice ledges with head winds over every gap
    B.turn('N',{gap:2.2,dy:.6,size:7});
    B.push(1.2,Object.assign({gap:true,toward:1,force:7.5,phase:.6},W));
    B.plat(5,{gap:2.4,dy:.8,kind:'ledge',w:4}).apples(2);
    B.turn('E',{gap:2.4,dy:.8,size:7});
    B.plat(5,{gap:2.4,dy:.6,kind:'ice',slick:true,w:4}).apples(2);
    B.push(1.3,Object.assign({gap:true,head:true,force:9,phase:0},W));
    B.plat(5,{gap:2.6,dy:.6,kind:'ice',slick:true,w:4}).apples(2);
    B.push(1.3,Object.assign({gap:true,head:true,force:9,phase:1.6},W));
    B.plat(8,{gap:2.6,dy:.6,kind:'ledge',w:4}); B.diver(-3.5,{model:'owl'});
    B.plat(10,{gap:2.6,dy:.6,kind:'pad',w:7}).apples(2).crate('mystery',-6,{off:-2}); B.cp(-2.5);                      // CP2
    // ---- C (twist): a long ice sheet where the gust slides you back, then gusts between ice ledges
    B.turn('N',{gap:2.2,dy:.6,size:7});
    B.push(1.2,Object.assign({gap:true,toward:-1,force:7.5,phase:2},W));
    B.plat(5,{gap:2.4,dy:.8,kind:'ice',slick:true,w:4});
    B.turn('E',{gap:2.4,dy:.6,size:7});
    B.plat(15,{gap:2.2,kind:'ice',slick:true,w:5}); B.push(-8,Object.assign({head:true,force:8,phase:.4},W)); B.apples(4);
    B.push(1.3,Object.assign({gap:true,head:true,force:9.5,phase:2.2},W));
    B.plat(4,{gap:2.6,dy:.6,kind:'ice',slick:true,w:4});
    B.plat(6,{gap:2.6,dy:.6,kind:'ledge',w:4}); B.bat(1.4,2.4,{model:'owl',wait:true});
    B.plat(12,{gap:2.6,dy:.6,kind:'pad',w:7}); B.walker(-8,-5,{model:'penguin',spd:2.6}); B.cp(-2.5);                  // CP3
    // optional: an icy shelf behind the pad with the golden apple (double jump)
    B.branch(B=>{ B.plat(4,{gap:-11,dy:3.2,kind:'ice',slick:true,w:3,off:-6,apples:false}); B.relic(-2,{off:-6}); });
    // ---- D: the last climb to the ridge: a gusty north step, two ice hops, the hut
    B.turn('N',{gap:2.2,dy:.6,size:7});
    B.push(1.2,Object.assign({gap:true,toward:1,force:8,phase:1.2},W));
    B.plat(6,{gap:2.4,dy:.8,kind:'ledge',w:4}).apples(2);
    B.turn('E',{gap:2.4,dy:.6,size:7}); B.cp(-2);                                                                        // CP4
    B.plat(5,{gap:2.4,dy:.6,kind:'ice',slick:true,w:4}).apples(2);
    B.push(1.3,Object.assign({gap:true,head:true,force:9.5,phase:.8},W));
    B.plat(5,{gap:2.6,dy:.6,kind:'ice',slick:true,w:4}).apples(2);
    B.plat(14,{gap:2.6,dy:.6,kind:'pad',w:10}).apples(5); B.goal(-6);
  },
});

// 6-2 Frozen Falls — signature: RETRACTING ICE LEDGES that slide in and out of the frozen waterfall (icicles as the secondary).
// Shape: a VERTICAL climb beside the falls: short east/west legs that each gain ~4 m, north steps between them (≈ 38 m up).
// intro: one ledge that slides out / develop: pairs (jump when the next one slides out) with icicles over the rests /
// twist: a three-ledge rippling staircase + a ledge sliding in from the side on a north step / conclude: the summit ice cave.
LVX.level('6-2',{name:'6-2 Frozen Falls',sub:'Climb the ledges of the frozen falls',theme:'frost',sky:['#8ac0e8','#e0f0ff'],fog:0xc8dcef,fogN:60,fogF:200,amb:.78},{
  theme:'frost', hint:'6-2 Frozen Falls — ice ledges slide in and out of the falls: jump when the next one slides out!',
  build(B){
    const G={glow:0x9ae8ff};
    const R=(dy,ph,o)=>B.retract(3,Object.assign({gap:2.4,dy,phase:ph},G,o||{}));
    // ---- A: the foot of the falls, the first sliding ledge (east)
    B.start(0,0,-2,'N',{w:6});
    B.plat(10,{kind:'pad',w:8}).apples(3);
    B.turn('E',{gap:2.2,dy:.8,size:7});
    B.plat(5,{gap:2.2,dy:1,kind:'ledge',w:4}).apples(2);
    R(1.2,0);
    B.plat(7,{gap:2.4,dy:1.2,kind:'ledge',w:4}); B.dropper(-3.5,{look:'icicle',period:3.4}); B.apples(2);
    B.turn('N',{gap:2.2,dy:1,size:7}); B.walker(-6,-3.2,{model:'penguin',spd:2.2}); B.cp(-1.4);                         // CP1
    // ---- B: back west: a pair of sliding ledges
    B.plat(5,{gap:2.4,dy:1.2,kind:'ledge',w:5}).apples(2);
    B.turn('W',{gap:2.4,dy:1,size:7});
    R(1.2,0); R(1.2,2.6);
    B.plat(7,{gap:2.4,dy:1.2,kind:'ledge',w:4}); B.dropper(-3.5,{look:'icicle',period:3.2}); B.apples(2);
    B.turn('N',{gap:2.2,dy:1,size:7}).crate('mystery',-2,{off:2}); B.cp(-1.4);                                        // CP2
    // ---- C: east again: a pair, icicles over the rest ledge, a lift frozen in the falls
    B.plat(5,{gap:2.4,dy:1.2,kind:'ledge',w:5}); B.bat(1.4,2.4,{model:'owl',wait:true});
    B.turn('E',{gap:2.4,dy:1,size:7});
    R(1.2,1); R(1.2,3.6);
    B.plat(9,{gap:2.4,dy:1.2,kind:'ledge',w:4}); B.dropper(-6,{look:'icicle',period:3}); B.dropper(-2.5,{look:'icicle',period:3,phase:1.5}); B.apples(3);
    B.lift(3,{gap:2.4,rise:3.4,spd:1.2,glow:0x9ae8ff});
    B.plat(9,{gap:2.4,dy:.2,kind:'pad',w:7}); B.walker(-7.5,-4.6,{model:'penguin',spd:2.4}); B.cp(-1.8);               // CP3
    B.branch(B=>{ B.plat(4,{gap:-10,dy:3.2,kind:'ice',slick:true,w:3,off:-6,apples:false}); B.relic(-2,{off:-6}); });
    // ---- D (twist): north step with a ledge sliding in from the side, then a three-ledge rippling staircase west
    B.turn('N',{gap:2.2,dy:1,size:7});
    B.retract(3,{gap:2.4,dy:1.2,phase:0,w:4,from:'E',glow:0x9ae8ff});
    B.plat(5,{gap:2.4,dy:1.2,kind:'ledge',w:5}).apples(2);
    B.turn('W',{gap:2.4,dy:1,size:7});
    R(1.2,.5); R(1.2,3.1); R(1.2,1.7);
    B.plat(8,{gap:2.4,dy:1.2,kind:'ledge',w:4}); B.dropper(-4,{look:'icicle',period:3.2}); B.apples(2);
    B.turn('N',{gap:2.2,dy:1,size:7}); B.cp(-1.4);                                                                      // CP4
    // ---- E: the summit: a last pair east, icicles, the ice cave
    B.plat(5,{gap:2.4,dy:1.2,kind:'ledge',w:5}).apples(2);
    B.turn('E',{gap:2.4,dy:1,size:7});
    R(1.2,2); R(1.2,.6);
    B.plat(6,{gap:2.4,dy:1.2,kind:'ledge',w:4}); B.dropper(-3,{look:'icicle',period:2.8}); B.apples(2);
    B.plat(14,{gap:2.4,dy:.6,kind:'pad',w:10}).apples(5); B.goal(-6);
  },
});

// 6-3 Avalanche Ridge — signature: SNOWBALLS rolling down the ridge at you: jump the small ones, sidestep the big ones.
// Shape: a long run UP the ridge seen from behind (north), wide lanes so you can dodge sideways, one short jog east, the summit.
// intro: one snowball on a wide slope / develop: two lines of snowballs out of step, a spring up a cliff band / twist: a giant
// snowball you must sidestep while small ones come down the middle / conclude: a short snow bridge onto the summit.
LVX.level('6-3',{name:'6-3 Avalanche Ridge',sub:'Run before the mountain does',theme:'frost',sky:['#9ac8f0','#ffffff'],fog:0xe0ecf8,fogN:60,fogF:210,amb:.84},{
  theme:'frost', mood:{top:0x8a9ab0,hor:0xd8e0ea,fog:0xc8d2de,light:.8,tint:0xe0e8ff}, hint:'6-3 Avalanche Ridge — jump the snowballs or spin to smash them. Step aside from the giant ones!',
  build(B){
    const S=(a,b,lat,o)=>{ const l=B.c.lat; B.c.lat=lat; B.roller(a,b,Object.assign({look:'snow'},o)); B.c.lat=l; };
    // ---- A: the foot of the ridge: a single snowball on a wide slope
    B.start(0,0,-2,'N',{w:9});
    B.plat(20,{kind:'pad',w:9}); S(-18,-1,0,{r:1,period:3.8,spd:6}); B.apples(4);
    B.plat(7,{gap:2.4,dy:1,kind:'ledge',w:8}).apples(2);
    B.plat(12,{gap:2.4,dy:1,kind:'pad',w:9}); B.walker(-8,-5,{model:'penguin',spd:2.4}); B.cp(-2.5);                     // CP1
    // ---- B: two lines of snowballs out of step, then a spring up a cliff band
    B.plat(22,{gap:2.4,dy:1,kind:'ledge',w:9}); S(-21,-1,-2.4,{r:.9,period:3.4}); S(-21,-1,2.4,{r:.9,period:3.4,phase:1.7}); B.apples(4);
    B.plat(8,{gap:2.4,dy:.8,kind:'ledge',w:7}); B.spring(-2,{pow:19});
    B.plat(12,{gap:1,dy:4.4,kind:'pad',w:9}).crate('mystery',-6,{off:-3}); B.diver(-9,{model:'owl'}); B.cp(-2.5);          // CP2
    // ---- C: a short jog east along the ridge crest, snowballs rolling across from the side slope
    B.turn('E',{gap:2.2,dy:.6,size:9});
    B.plat(14,{kind:'ledge',w:6}); S(-13,-1,0,{r:.85,period:3.2,spd:6.5}); B.apples(3);
    B.turn('N',{gap:2.4,dy:.8,size:9}); B.walker(-6.5,-3.2,{model:'penguin',spd:2.6}); B.cp(-1.4);                       // CP3
    B.branch(B=>{ B.c.lat=-2.8; B.spring(-6.5,{pow:19}); B.plat(3,{gap:-8,dy:4.6,kind:'ledge',w:3,off:-7,apples:false}); B.relic(-1.5,{off:-7}); });
    // ---- C2: the boulder field: three lines of snowballs out of step, an owl over a narrow ledge, a spring up the next band
    B.plat(24,{gap:2.4,dy:1,kind:'ledge',w:10}); S(-23,-1,-3.2,{r:.8,period:3.6}); S(-23,-1,0,{r:.8,period:4.6,phase:1.2}); S(-23,-1,3.2,{r:.8,period:3.6,phase:2.4}); B.apples(4);
    B.plat(5,{gap:2.6,dy:.6,kind:'ledge',w:5}); B.diver(-2.5,{model:'owl'});
    B.plat(8,{gap:2.6,dy:.6,kind:'ledge',w:7}); B.spring(-2,{pow:19});
    B.plat(12,{gap:1,dy:4.4,kind:'pad',w:9}).apples(3); B.cp(-2.5);            // CP4
    // ---- D (twist): the avalanche gully: a giant snowball down the east side, small ones down the middle and the west
    B.plat(24,{gap:2.4,dy:1,kind:'ledge',w:10}); S(-23,-1,2.7,{r:1.8,period:4,spd:5.5}); S(-23,-1,0,{r:.85,period:3,phase:1.2,spd:6.5}); B.apples(4);
    B.plat(6,{gap:2.4,dy:.8,kind:'ledge',w:7}).apples(2);
    B.plat(20,{gap:2.4,dy:.8,kind:'ice',slick:true,w:10}); S(-19,-1,-2.7,{r:1.7,period:3.8,spd:5.5,phase:.6}); S(-19,-1,1.2,{r:.85,period:3.2,spd:6.5,phase:2}); B.apples(3);
    B.plat(12,{gap:2.4,dy:.8,kind:'pad',w:9}).apples(2); B.walker(-8,-5,{model:'penguin',spd:2.8}); B.cp(-2.5);         // CP5
    // ---- E: the snow bridge onto the summit
    B.plat(4,{gap:2.4,dy:.6,kind:'ledge',w:6});
    B.bridge(22,{gap:.4,gaps:[6,7,15],speed:5.8,delay:.7}); B.apples(4);
    B.plat(14,{gap:.6,kind:'pad',w:10}).apples(5); B.goal(-6);
  },
});
