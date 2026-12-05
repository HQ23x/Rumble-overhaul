// 2-1 Sentinel Steps — signature: PRESSURE PLATES that raise glowing bridges for a few seconds. A ziggurat climb (switchbacks).
// intro: one plate, one bridge, solid ground below / develop: plates on the stairs with a stone guard, a timed pair of tiles /
// twist: a plate that raises the bridge for good — but crushers guard the hall before it / conclude: a race over three tiles to the altar.
LVX.level('2-1',{name:'2-1 Sentinel Steps',sub:'Step on the plates, beat the clock',theme:'temple',sky:['#ffb56b','#6a3a48'],fog:0xd98a55,fogN:70,fogF:190,amb:.6},{
  theme:'temple', hint:'2-1 Sentinel Steps — step on the red plates to raise the bridges, then hurry across!',
  build(B){
    // ---- A: the courtyard (north), the first plate
    B.start(0,0,-2,'N',{w:6});
    B.plat(12,{kind:'ground',w:9}).apples(4).crate('basic',-4,{off:-2.5}).crate('basic',-4,{off:2.5});
    B.button(-2,'a',{dur:9});
    B.timed(4,'a',{gap:2.2,w:4});
    B.timed(4,'a',{gap:2.2,w:4});
    B.plat(10,{gap:2.2,dy:.6,kind:'brick',w:8}).apples(3); B.guard(-8,-2,{model:'sentinel'}); B.cp(-2);           // CP1
    // ---- B: east up the great stairs
    B.turn('E',{gap:2.2,dy:.8,size:8});
    B.plat(4,{kind:'brick',w:5}).apples(1);
    B.plat(3,{dy:1.2,kind:'brick',w:5}).apples(1);
    B.plat(3,{dy:1.2,kind:'brick',w:5}).apples(1);
    B.plat(8,{dy:1.2,kind:'brick',w:5}); B.spikes(-4,2.2,{phase:0}); B.apples(2);
    B.plat(7,{gap:2.6,dy:.6,kind:'brick',w:5}); B.button(-2,'b',{dur:7});
    B.timed(3,'b',{gap:2.4,w:3});
    B.timed(3,'b',{gap:2.4,dy:.6,w:3});
    B.plat(10,{gap:2.4,dy:.6,kind:'brick',w:7}).apples(3); B.walker(-8,-2,{model:'scarab',spd:1.8}); B.cp(-3);          // CP2
    // ---- C: back west, one tier up: ledges slide out of the wall, a sentinel, fire
    B.turn('N',{gap:2.2,dy:1,size:7});
    B.plat(4,{dy:1.2,kind:'brick',w:5});
    B.turn('W',{gap:2,dy:1,size:7});
    B.retract(3,{gap:2.4,phase:0});
    B.retract(3,{gap:2.4,phase:2});
    B.plat(14,{gap:2.4,dy:.6,kind:'brick',w:5}); B.fire(-10,{phase:0}); B.fire(-5,{phase:1.4}); B.apples(3);
    B.plat(5,{gap:2.6,dy:1,kind:'ledge',w:4}); B.bat(1.4,2.2,{wait:true,model:'bat'});
    B.plat(10,{gap:2.6,dy:.6,kind:'brick',w:7}).apples(3).crate('mystery',-5,{off:-2}); B.walker(-8,-2,{model:'sentinel',armored:true,spd:1.4}); B.cp(-3);   // CP3
    // optional: the golden apple on a high ledge behind the sentinel (double jump)
    B.branch(B=>{ B.plat(4,{gap:-11,dy:3.2,kind:'brick',w:3,off:-6,apples:false}); B.relic(-2,{off:-6}); });
    // ---- D: east again, the top tier: the crusher hall, then a plate that raises the bridge for good
    B.turn('N',{gap:2.2,dy:1,size:7});
    B.plat(4,{dy:1.2,kind:'brick',w:5});
    B.turn('E',{gap:2,dy:.8,size:7});
    B.plat(18,{kind:'brick',w:5}); B.crusher(-14,{phase:0}); B.crusher(-8,{phase:1.6}); B.apples(4);
    B.plat(6,{gap:2.6,dy:.6,kind:'brick',w:6}); B.button(-2,'c',{dur:0,color:0x4ad0ff});
    B.timed(10,'c',{gap:2.4,w:4,glow:0x4ad0ff}); B.apples(4);
    B.plat(10,{gap:2.4,dy:.6,kind:'brick',w:7}); B.guard(-8,-2,{model:'sentinel'}); B.cp(-3);                       // CP4
    // ---- E: north to the altar: a three-tile race
    B.turn('N',{gap:2.2,dy:.6,size:7});
    B.plat(6,{kind:'brick',w:6}); B.button(-2,'d',{dur:6.5});
    B.timed(3,'d',{gap:2.4,w:3});
    B.timed(3,'d',{gap:2.4,dy:.6,w:3,off:1});
    B.timed(3,'d',{gap:2.4,dy:.6,w:3});
    B.plat(14,{gap:2.4,dy:.6,kind:'brick',w:10}).apples(6); B.goal(-6);
  },
});
