// 5-2 Minecart Ravine — signature: RAIL CARTS (moving platforms on rails) across a crystal ravine + crystal planks that shatter.
// intro: one cart over a short gap / develop: carts in a chain, shattering planks / twist: carts that run sideways under bats /
// conclude: the mine office.
LVX.level('5-2',{name:'5-2 Minecart Ravine',sub:'Hop the carts across the deep',theme:'crystal',sky:['#202848','#5a6aa8'],fog:0x2a3050,fogN:40,fogF:150,amb:.55},{
  theme:'crystal', mood:{top:0x0a1028,hor:0x3a5aa0,sun:0x9ab8ff,fog:0x22305a,light:.85,tint:0x9ab8ff,stars:1}, hint:'5-2 Minecart Ravine — jump on the rail carts and ride them across. Crystal planks shatter!',
  build(B){
    // ---- A: the mine yard (east)
    B.start(0,0,-2,'E',{w:6});
    B.plat(12,{kind:'ground',w:7}).apples(4).crate('basic',-5,{off:-2}).crate('basic',-3.5,{off:-2});
    B.mover(4,{gap:2.4,amp:2.6,spd:1.0,w:4,glow:0x80e8ff});
    B.plat(8,{gap:2.6,dy:.4,kind:'ledge',w:5}).apples(2);
    B.crumble(3,{gap:2.4,w:4});
    B.crumble(3,{gap:2.4,dy:.4,w:4});
    B.plat(10,{gap:2.4,dy:.4,kind:'pad',w:7}); B.walker(-8,-2,{model:'crab',spd:1.8}); B.cp(-3);                              // CP1
    // ---- B: two carts in a row
    B.mover(4,{gap:2.6,amp:2.6,spd:1.0,w:4,glow:0x80e8ff});
    B.mover(4,{gap:2.6,dy:.4,amp:2.4,spd:1.1,phase:1.4,w:4,glow:0x80e8ff});
    B.plat(6,{gap:2.6,dy:.4,kind:'ledge',w:5}).apples(2); B.bat(1.4,2.4,{model:'bat'});
    B.plat(10,{gap:2.6,dy:.4,kind:'pad',w:7}).crate('mystery',-5,{off:-2}); B.cp(-3);                                       // CP2
    // ---- C: north: sideways carts under bats
    B.turn('N',{gap:2.2,size:7});
    B.mover(4,{gap:2.4,amp:2.4,spd:1.0,w:4,axis:'x',glow:0x80e8ff});
    B.plat(3,{gap:2.4,kind:'stone',w:3});
    B.mover(4,{gap:2.4,amp:2.4,spd:1.1,w:4,axis:'x',phase:1,glow:0x80e8ff});
    B.plat(6,{gap:2.4,dy:.4,kind:'ledge',w:5}); B.bat(-3,2.6,{model:'bat',axis:'x',amp:2.2});
    B.crumble(3,{gap:2.4,w:4});
    B.plat(9,{gap:2.4,dy:.4,kind:'pad',w:8}); B.walker(-7,-2,{model:'crab',spd:2}); B.cp(-3);                                // CP3
    // optional: a cart siding with the golden apple
    B.branch(B=>{ B.dir('E'); B.c.lat=0; B.c.z+=2; B.plat(3,{gap:6.6,dy:1.2,kind:'stone',w:3,apples:false}); B.plat(3,{gap:2.6,dy:1.2,kind:'ledge',w:3,apples:false}); B.relic(-1.5); });
    // ---- D: west along the ravine wall: shattering planks and carts
    B.turn('W',{gap:2.2,size:7});
    B.crumble(3,{gap:2.4,w:4});
    B.crumble(3,{gap:2.4,dy:.4,w:4});
    B.plat(3,{gap:2.4,kind:'stone',w:3});
    B.mover(4,{gap:2.4,amp:2.6,spd:1.0,w:4,glow:0x80e8ff});
    B.plat(8,{gap:2.6,dy:.4,kind:'ledge',w:5}); B.shooter(-2,{model:'wisp',h:1.6,period:3.2}); B.apples(2);
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                          // CP4
    // ---- E: north to the mine office
    B.turn('N',{gap:2.2,size:7});
    B.mover(4,{gap:2.4,amp:2.4,spd:1.1,w:4,glow:0x80e8ff});
    B.crumble(3,{gap:2.6,w:4});
    B.plat(14,{gap:2.4,dy:.4,kind:'pad',w:10}).apples(6); B.goal(-6);
  },
});
