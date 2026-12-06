// 1-2 Rolling River — signature: sinking LILY PADS + LOGS that roll down at you. Shape: a long side-scroller heading EAST
// down the river (two short north bends over side creeks), height profile: down the falls to the water, then up the far bank.
// intro: one log on flat ground, two lilies over a pool / develop: lily runs on the river, a log on the gravel bar, a raft /
// twist: logs tumbling down the rapids as you climb, lilies on the terraces between them / conclude: canopy decks to the goal.
LVX.level('1-2',{name:'1-2 Rolling River',sub:'Jump the logs, don\'t linger on the lilies',theme:'jungle',sky:['#80d8ff','#c6eb9a'],fog:0xb4df94,fogN:70,fogF:200,amb:.76},{
  theme:'jungle', mood:{hor:0xffd8a0,sun:0xffc070,tint:0xffd090,light:1.0}, hint:'1-2 Rolling River — jump the rolling logs and keep moving on the lily pads!',
  build(B){
    // ---- A: down the falls to the river (east, descending)
    B.start(0,8,-2,'E',{w:5});
    B.plat(12,{kind:'ground',w:7}).apples(4);                                                                   // y 8
    B.plat(6,{gap:2.2,dy:-1.4,kind:'ledge',w:4}).apples(2);                                                    // 6.6
    B.plat(14,{gap:2.2,dy:-1.4,kind:'ground',w:5}); B.roller(-13,-1,{period:3.8}); B.apples(3);                // 5.2 first log, flat
    B.sink(2.8,{gap:2.2,dy:-1.2,w:2.8});                                                                       // 4.0 first lilies
    B.sink(2.8,{gap:2.2,w:2.8});
    B.plat(10,{gap:2.4,dy:-.8,kind:'pad',w:8}).apples(2); B.walker(-8.5,-6,{model:'frog',hop:7,spd:1.4}); B.cp(-2.5);   // 3.2 CP1
    // ---- B: on the river: lily runs, a log on the gravel bar, a log raft
    B.sink(2.8,{gap:2.3,dy:-.8,w:2.8});                                                                        // 2.4
    B.sink(2.8,{gap:2.3,w:2.8});
    B.sink(2.8,{gap:2.3,dy:-.4,w:2.8});                                                                        // 2.0
    B.plat(3,{gap:2.3,kind:'stone',w:3}); B.bat(1.4,2.4,{wait:true});
    B.plat(14,{gap:2.6,dy:-.4,kind:'ground',w:5}); B.roller(-13,-1,{period:3.2}); B.apples(3);                 // 1.6 gravel bar
    B.plat(3,{gap:2.3,kind:'stone',w:3});                                                                      // footing before the raft
    B.mover(4,{gap:2.6,amp:2.4,spd:1.0,w:3});
    B.plat(10,{gap:2.6,kind:'pad',w:8}).apples(2).crate('mystery',-5,{off:-2.5}); B.cp(-2.5);                  // 1.6 CP2
    // optional: a mossy shelf above the pad's back edge with the golden apple
    B.branch(B=>{ B.c.x-=3; B.c.z-=4; B.dir('N'); B.c.lat=0; B.plat(3,{gap:3,dy:2.2,kind:'ledge',w:3,apples:false}); B.relic(-1.5); B.apples(2,{h:.4}); });
    // ---- first bend: north over a side creek on lilies
    B.turn('N',{gap:2.4,size:7});                                                                              // 1.6
    B.sink(2.8,{gap:2.3,w:2.8,off:-1});
    B.sink(2.8,{gap:2.3,w:2.8,off:1});
    B.sink(2.8,{gap:2.3,w:2.8,off:-.5});
    B.turn('E',{gap:2.4,dy:.4,size:7});                                                                        // 2.0
    // ---- C: up the rapids: logs tumble down at you, lily terraces between
    B.plat(16,{kind:'ground',w:5}); B.roller(-15,-1,{period:3.2,spd:6.5}); B.apples(3);                        // 2.0
    B.plat(5,{gap:2.4,dy:1.2,kind:'ledge',w:4}).apples(2);                                                     // 3.2
    B.sink(2.8,{gap:2.3,dy:.6,w:2.8});                                                                         // 3.8
    B.sink(2.8,{gap:2.3,dy:.4,w:2.8});                                                                         // 4.2
    B.plat(16,{gap:2.4,dy:.8,kind:'ground',w:5}); B.roller(-15,-1,{period:3,phase:1.2,spd:6.5}); B.apples(3);  // 5.0
    B.plat(10,{gap:2.4,dy:.6,kind:'pad',w:8}).apples(2); B.cp(-3);                                             // 5.6 CP3
    // ---- second bend: north up the bank
    B.turn('N',{gap:2.4,dy:.6,size:7});                                                                        // 6.2
    B.plat(5,{gap:2.4,dy:1.2,kind:'ledge',w:5}).apples(2);                                                     // 7.4
    B.turn('E',{gap:2.4,dy:.6,size:7});                                                                        // 8.0
    // ---- D: the canopy decks: crumbling planks, a barrel, a mushroom up to the dock
    B.plat(8,{kind:'deck',w:4}).apples(3);
    B.crumble(3,{gap:2.4,w:4});
    B.crumble(3,{gap:2.4,dy:.4,w:4});                                                                          // 8.4
    B.plat(14,{gap:2.4,dy:.4,kind:'deck',w:4}); B.roller(-13,-1,{look:'barrel',period:3.2,r:.6}); B.apples(3); // 8.8
    B.plat(6,{gap:2.6,dy:.6,kind:'ledge',w:4}).apples(2); B.spring(-1.3);                                      // 9.4
    B.plat(14,{gap:1.2,dy:3.2,kind:'pad',w:10}).apples(5); B.goal(-6);                                         // 12.6
  },
});
