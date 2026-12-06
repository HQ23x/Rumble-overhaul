// 5-3 Crystal Collapse — signature: FALLING CRYSTALS (shards drop from the roof; a shadow warns first) + COLLAPSING BRIDGES.
// Shape: an escape run seen from behind (mostly north) with one long side-on crossing over the chasm on collapsing bridges.
// intro: one shard on a wide floor + a short bridge that falls behind you / develop: a gallery where shards fall in a zig-zag,
// weave between the shadows / twist: the long side-on crossing: two collapsing spans and a rock island under falling shards /
// conclude: the last shards and a long collapsing bridge out of the cave.
LVX.level('5-3',{name:'5-3 Crystal Collapse',sub:'Run before the cave comes down',theme:'crystal',sky:['#2a1a3a','#7a5aa8'],fog:0x2a2040,fogN:40,fogF:150,amb:.52},{
  theme:'crystal', mood:{top:0x1a0a2a,hor:0x7a4ab0,sun:0xc89aff,fog:0x3a2a5a,light:.85,tint:0xc89aff}, hint:'5-3 Crystal Collapse — a dark shadow means a crystal is about to fall there. Bridges collapse behind you: keep moving!',
  build(B){
    const drop=(a,lat,o)=>{ const l=B.c.lat; B.c.lat=lat; B.dropper(a,Object.assign({look:'icicle'},o)); B.c.lat=l; return B; };   // a crystal shard at a lateral spot
    // ---- A: the cave floor (north): one shard on wide ground, then a first short bridge
    B.start(0,0,-2,'N',{w:6});
    B.plat(14,{kind:'ground',w:8}).apples(4); drop(-6,0,{period:3.4});
    B.plat(6,{gap:2.4,dy:.6,kind:'ledge',w:6}).apples(2);
    B.bridge(10,{gap:.4,gaps:[5],speed:5,delay:1});
    B.plat(10,{gap:.4,kind:'pad',w:8}).apples(2); B.cp(-3);                                                                   // CP1
    // ---- B: the shard gallery: shards fall in a zig-zag, weave between the shadows
    B.plat(18,{gap:2.4,dy:.4,kind:'crystal',w:7}); drop(-15,-1.6,{period:3.2}); drop(-10,1.6,{period:3.2,phase:1.1}); drop(-5,-1.2,{period:3.2,phase:2.2}); B.apples(4);
    B.plat(5,{gap:2.6,dy:.6,kind:'ledge',w:5}).apples(1);
    B.bat(1.4,2.4,{model:'bat',wait:true});
    B.plat(10,{gap:2.6,dy:.4,kind:'pad',w:8}).apples(2).crate('mystery',-5,{off:-2.5}); B.cp(-3);                                        // CP2
    // optional: a crystal niche off the west side of the pad with the golden apple, under a falling shard
    B.branch(B=>{ B.dir('W'); B.c.lat=0; B.c.z+=2; B.plat(3,{gap:6.6,dy:1,kind:'crystal',w:3,apples:false}); B.relic(-1.5); B.dropper(-1.5,{look:'icicle',period:3}); B.plat(3,{gap:2.4,dy:.8,kind:'stone',w:3,apples:false}).apples(2); });
    // ---- C: the long side-on crossing (east): two collapsing spans, a rock island under falling shards
    B.turn('E',{gap:2.2,dy:.4,size:8});
    B.plat(5,{kind:'ledge',w:5}).apples(2);
    B.bridge(14,{gap:.4,gaps:[4,9],speed:5.4,delay:.8}); B.apples(3);
    B.plat(9,{gap:.4,kind:'ledge',w:5}); B.dropper(-6,{look:'rock',period:3.2}); B.dropper(-2.6,{look:'icicle',period:3.2,phase:1.4});
    B.bridge(16,{gap:.4,gaps:[5,10,11],speed:5.8,delay:.7}); B.apples(3);
    B.plat(10,{gap:.4,kind:'pad',w:8}).apples(2); B.cp(-3);                                                                  // CP3
    // ---- D: the escape (north): stepping stones under shards, a jelly over the gap, crabs
    B.turn('N',{gap:2.2,size:8});
    B.plat(8,{kind:'crystal',w:6}).apples(2); drop(-4,1.4,{period:3});
    B.plat(4,{gap:2.6,dy:.4,kind:'stone',w:4,off:-1.4}).apples(1);
    B.plat(4,{gap:2.6,dy:.4,kind:'stone',w:4,off:1.4});
    B.bat(1.4,2.4,{model:'jelly',wait:true});
    B.plat(14,{gap:2.6,dy:.4,kind:'crystal',w:7}); drop(-11,1.4,{period:3,phase:.4}); drop(-6.5,-1.4,{period:3,phase:1.5}); B.walker(-4,-1,{model:'crab',spd:1.5}); B.apples(3);
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:8}).apples(2); B.cp(-3);                                                            // CP4
    // ---- E: out of the cave over the last collapsing bridge
    B.plat(6,{gap:2.4,kind:'ledge',w:5}); drop(-3,0,{period:2.8,look:'rock'});
    B.bridge(22,{gap:.4,gaps:[5,6,12,17,18],speed:6,delay:.6}); B.apples(4);
    B.plat(14,{gap:.4,kind:'pad',w:10}).apples(5); B.goal(-6);
  },
});
