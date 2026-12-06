// 1-2 Rolling River — signature: LOGS that roll down at you + sinking LILY PADS on the river.
// intro: one log on flat ground (jump it) / develop: logs on a rising slope, lilies that sink if you wait /
// twist: lilies + a log raft (mover) with a frog hopping on the bank / conclude: canopy decks, a barrel, then the goal dock.
LVX.level('1-2',{name:'1-2 Rolling River',sub:'Jump the logs, don\'t linger on the lilies',theme:'jungle',sky:['#80d8ff','#c6eb9a'],fog:0xb4df94,fogN:70,fogF:200,amb:.76},{
  theme:'jungle', mood:{hor:0xffd8a0,sun:0xffc070,tint:0xffd090,light:1.0}, hint:'1-2 Rolling River — jump the rolling logs and keep moving on the lily pads!',
  build(B){
    // ---- A: the bank, the first lilies
    B.start(0,0,-2,'N',{w:6});
    B.plat(14,{kind:'ground',w:8}).apples(5);
    B.plat(6,{gap:2.2,kind:'ledge',w:5}).apples(2).crate('basic',-3,{off:-1.6}).crate('basic',-3,{off:1.6});
    B.sink(2.6,{gap:2.2,w:2.6});
    B.sink(2.6,{gap:2.2,w:2.6});
    B.sink(2.6,{gap:2.2,w:2.6,off:1});
    B.plat(10,{gap:2.4,dy:.6,kind:'pad',w:8}).apples(3); B.walker(-8,-2,{model:'frog',hop:7,spd:1.6}); B.cp(-3);              // CP1
    // ---- B: east up the slope, logs roll down at you
    B.turn('E',{gap:2.4,dy:.8,size:8});
    B.plat(16,{kind:'ground',w:5}); B.roller(-15,-1,{period:3.6}); B.apples(5);
    B.plat(5,{gap:2.6,dy:1.2,kind:'ledge',w:4}).apples(2);
    B.plat(16,{gap:2.4,dy:1.2,kind:'ground',w:5}); B.roller(-15,-1,{period:3,phase:1.2}); B.apples(4).crate('mystery',-8,{off:-1.6});
    B.plat(5,{gap:2.8,dy:1,kind:'ledge',w:4}); B.bat(1.4,2.2,{wait:true});
    B.plat(10,{gap:2.6,dy:.6,kind:'pad',w:7}).apples(3); B.cp(-3);                                                              // CP2
    // optional: a hidden ledge behind the pad with a stack of crates
    B.branch(B=>{ B.c.lat=-5.6; B.plat(5,{gap:-8,dy:2.6,kind:"ledge",w:3,apples:false,off:-5.6}); B.crate("basic",-2.5,{off:-5.6}).crate("basic",-2.5,{off:-5.6,stack:1}).crate("mystery",-1,{off:-5.6}); });
    // ---- C: north across the river: lilies, a log raft, a frog
    B.turn('N',{gap:2.4,size:7});
    B.sink(2.6,{gap:2.3,w:2.6,off:-1});
    B.sink(2.6,{gap:2.3,w:2.6,off:1});
    B.plat(3,{gap:2.3,kind:'stone',w:3});
    B.mover(4,{gap:2.6,amp:2.4,spd:1.0,w:3});
    B.sink(2.6,{gap:2.4,w:2.6});
    B.plat(9,{gap:2.4,dy:.6,kind:'pad',w:8}).apples(3); B.walker(-7,-2,{model:'boar'});
    B.spring(-1.6);
    B.plat(6,{gap:1,dy:4.4,kind:'ledge',w:5}).apples(2);
    B.plat(9,{gap:2.6,dy:.8,kind:'pad',w:7}); B.cp(-3);                                                                          // CP3
    // ---- D: west along the canopy decks: crumbling planks, a barrel, a diving owl
    B.turn('W',{gap:2.4,dy:.6,size:7});
    B.plat(8,{kind:'deck',w:4}).apples(3);
    B.crumble(3,{gap:2.4,w:4});
    B.crumble(3,{gap:2.4,dy:.4,w:4});
    B.plat(14,{gap:2.4,dy:.4,kind:'deck',w:4}); B.roller(-13,-1,{look:'barrel',period:3.2,r:.6}); B.apples(4);
    B.plat(6,{gap:2.8,dy:.8,kind:'ledge',w:4}); B.diver(-3,{model:'owl'});
    B.plat(9,{gap:2.6,dy:.6,kind:'pad',w:7}).apples(2).crate('mystery',-4); B.cp(-3);                                             // CP4
    // ---- E: north to the dock: the last lilies and a raft, then a wide finish
    B.turn('N',{gap:2.4,size:7});
    B.sink(2.6,{gap:2.3,w:2.6});
    B.plat(3,{gap:2.3,kind:'stone',w:3});
    B.mover(4,{gap:2.6,amp:2.2,spd:1.1,w:3,axis:'x'});
    B.sink(2.6,{gap:2.4,w:2.6,off:-1});
    B.sink(2.6,{gap:2.3,w:2.6,off:1});
    B.plat(12,{gap:2.4,dy:.6,kind:'ground',w:9}).apples(5); B.goal(-5);
  },
});
