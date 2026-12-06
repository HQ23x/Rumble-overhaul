// 2-3 Relic Escape — signature: SINKING SAND + BOULDERS rolling down the dunes. A long side-on run out of the temple.
// intro: one sand island (don't stop) / develop: boulders down a slope, sand + crushers / twist: sand under rolling boulders /
// conclude: the desert gate.
LVX.level('2-3',{name:'2-3 Relic Escape',sub:'The sand swallows the slow',theme:'temple',sky:['#ffd08a','#e07a4a'],fog:0xe8b07a,fogN:70,fogF:210,amb:.66},{
  theme:'temple', mood:{top:0x3a2a6a,hor:0xff8a4a,sun:0xff6a30,tint:0xff9050,fog:0xc87050,light:.85}, hint:'2-3 Relic Escape — sand sinks under you and boulders roll down the dunes. Don\'t stop!',
  build(B){
    // ---- A: out of the temple door (east, side view)
    B.start(0,0,-2,'E',{w:6});
    B.plat(12,{kind:'brick',w:7}).apples(4);
    B.sink(3,{gap:2.2,w:3.4,look:'sand',color:0xd8b880,hold:1.6});
    B.sink(3,{gap:2.2,w:3.4,look:'sand',color:0xd8b880,hold:1.6});
    B.plat(8,{gap:2.2,dy:.6,kind:'ledge',w:6}).apples(3); B.walker(-6,-1.5,{model:'scarab'});
    B.plat(16,{gap:2.4,dy:.8,kind:'ground',w:5}); B.roller(-15,-1,{look:'boulder',r:.9,period:3.4}); B.apples(5);
    B.plat(10,{gap:2.6,dy:.6,kind:'pad',w:7}).apples(2); B.cp(-3);                                                        // CP1
    // ---- B: sand and crushers
    B.sink(3,{gap:2.3,w:3.4,look:'sand',color:0xd8b880});
    B.plat(14,{gap:2.3,dy:.4,kind:'brick',w:5}); B.crusher(-10,{phase:0}); B.crusher(-4,{phase:1.7}); B.apples(3);
    B.sink(3,{gap:2.3,w:3.4,look:'sand',color:0xd8b880});
    B.sink(3,{gap:2.3,dy:.4,w:3.4,look:'sand',color:0xd8b880});
    B.plat(6,{gap:2.3,dy:.6,kind:'ledge',w:5}); B.shooter(-2,{model:'drone',h:1.4,period:3.2});
    B.plat(10,{gap:2.6,dy:.6,kind:'pad',w:7}).apples(2).crate('mystery',-5,{off:-2}); B.cp(-3);                             // CP2
    // ---- C: a dune climb north (behind view), boulders coming down at you
    B.turn('N',{gap:2.2,dy:.6,size:8});
    B.plat(16,{kind:'ground',w:6}); B.roller(-15,-1,{look:'boulder',r:.9,period:3.2}); B.apples(4);
    B.plat(4,{gap:2.4,dy:1.2,kind:'ledge',w:5});
    B.plat(16,{gap:2.4,dy:1.2,kind:'ground',w:6}); B.roller(-15,-1,{look:'boulder',r:.9,period:2.8,phase:1}); B.apples(4);
    B.plat(9,{gap:2.6,dy:.6,kind:'pad',w:8}); B.walker(-7,-2,{model:'scarab',spd:2}); B.cp(-3);                            // CP3
    // optional: a sand pit ledge with the golden apple, off to the west (two sinking steps)
    B.branch(B=>{ B.dir('W'); B.c.lat=0; B.c.z+=1.5; B.sink(3,{gap:6.4,w:3,look:'sand',color:0xd8b880}); B.plat(3,{gap:2.6,dy:.8,kind:'ledge',w:3,apples:false}); B.relic(-1.5); });
    // ---- D: east again along the dune crest: sand + rollers together
    B.turn('E',{gap:2.2,dy:.6,size:8});
    B.sink(3,{gap:2.3,w:3.4,look:'sand',color:0xd8b880});
    B.plat(14,{gap:2.3,dy:.4,kind:'ground',w:5}); B.roller(-13,-1,{look:'boulder',r:.8,period:3}); B.apples(4);
    B.sink(3,{gap:2.4,w:3.4,look:'sand',color:0xd8b880}); B.bat(1.4,2.4,{model:'bat'});
    B.sink(3,{gap:2.3,dy:.4,w:3.4,look:'sand',color:0xd8b880});
    B.plat(9,{gap:2.4,dy:.6,kind:'pad',w:7}).apples(2); B.cp(-3);                                                          // CP4
    // ---- E: the desert gate
    B.plat(10,{gap:2.6,kind:'brick',w:5}); B.spikes(-5,2.4,{phase:.5}); B.apples(3);
    B.crumble(3,{gap:2.4,w:4});
    B.plat(14,{gap:2.4,dy:.6,kind:'brick',w:10}).apples(6); B.goal(-6);
  },
});
