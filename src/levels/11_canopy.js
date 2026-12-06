// 1-1 Canopy Steps — signature: BOUNCE MUSHROOMS. Forest floor -> canopy -> giant mushroom.
// intro: one mushroom on safe ground (miss = land back on the floor) / develop: mushrooms over gaps, a boar, a bat /
// twist: mushrooms on crumbling planks (bounce before they drop) / conclude: an easy canopy run to the giant mushroom.
LVX.level('1-1',{name:'1-1 Canopy Steps',sub:'Bounce up to the treetops',theme:'jungle',sky:['#7cd2ff','#bfe9ff'],fog:0xbfe3d0,fogN:70,fogF:200,amb:.78},{
  theme:'jungle', hint:'1-1 Canopy Steps — bounce on the glowing mushrooms to climb into the treetops!',
  build(B){
    // ---- A: the forest floor (north), first mushroom
    B.start(0,0,-2,'N',{w:5});
    B.plat(16,{kind:'ground',w:7}).apples(5);
    B.plat(6,{gap:2.4,kind:'ledge',w:5}).apples(2);
    B.plat(10,{gap:2.6,dy:1.2,kind:'pad',w:7});
    B.spring(-3);                                                   // first mushroom: up onto the ledge
    B.plat(8,{gap:.5,dy:4.6,kind:'ledge',w:6}).apples(3);
    B.crate('basic',-5,{off:-1.5}).crate('basic',-5,{off:1.5}).crate('mystery',-2.5,{off:0});
    B.plat(10,{gap:3,kind:'pad',w:7}); B.walker(-8,-2,{model:'boar'}); B.cp(-3);    // CP1 + first boar
    // ---- B: east along a fallen trunk, mushrooms over gaps (side view)
    B.turn('E',{gap:2.5,dy:1.2,size:8});
    B.plat(7,{kind:'deck',w:4}).apples(3);
    B.spring(-1.2);
    B.plat(5,{gap:3.5,dy:3.2,kind:'ledge',w:4});
    B.plat(6,{gap:2.6,kind:'ledge',w:4}); B.bat(1.6,2.4,{wait:true});
    B.plat(5,{gap:3,dy:1.4,kind:'ledge',w:4}).apples(2);
    B.spring(-1.3);
    B.plat(10,{gap:4,dy:3.6,kind:'pad',w:6}); B.walker(-6,-3.5,{model:'beetle',armored:true,spd:1.6});   /* clear of the mushroom landing */
    B.cp(-2);                                                                       // CP2
    // optional: a high branch with the golden apple (a mushroom on the pad's back corner)
    B.branch(B=>{ B.c.lat=-1.8; B.spring(-6.5); const p=B.pt(-6.5,-1.8); B.c.x=p.x; B.c.z=p.z; B.dir('N'); B.c.lat=0; B.plat(3,{gap:1.2,dy:5.2,kind:'ledge',w:3,apples:false}); B.relic(-1.5); B.apples(2,{h:.6}); });
    // ---- C: north up the canopy: mushrooms on crumbling planks (the twist)
    B.turn('N',{gap:2.4,dy:.8,size:7});
    B.crumble(3,{gap:2.4,dy:.6,w:4});
    B.crumble(3,{gap:2.6,dy:.6,w:4});
    B.plat(6,{gap:2.4,dy:.6,kind:'ledge',w:5}).apples(2);
    B.spring(-1.5);
    B.plat(6,{gap:3.2,dy:4,kind:'deck',w:5}); B.shooter(-1,{model:'owl',h:1.4,period:3});
    B.plat(7,{gap:2.8,dy:.8,kind:'pad',w:7}); B.cp(-2);                              // CP3
    // ---- D: west to the giant mushroom (conclude: wide, easy, lots of apples)
    B.turn('W',{gap:2.4,size:7});
    B.mover(4,{gap:2.5,amp:2.2,spd:1.0,w:4});
    B.plat(8,{gap:2.5,dy:1,kind:'deck',w:4}).apples(4);
    B.plat(6,{gap:2.6,dy:1.2,kind:'ledge',w:4}).apples(2).crate('mystery',-3);
    B.plat(10,{gap:2.6,dy:1.2,kind:'pad',w:8}).apples(3); B.walker(-8,-3,{model:'boar',spd:1.8}); B.cp(-3);           // CP4
    // ---- E: the canopy crown (the exam): a mushroom up to a deck, then two crumbling planks
    B.turn('N',{gap:2.4,size:7});
    B.plat(6,{kind:'ledge',w:5}).apples(2); B.spring(-1.5);
    B.plat(7,{gap:3.2,dy:4,kind:'deck',w:5}).apples(2);
    B.crumble(3,{gap:2.4,dy:.4,w:4});
    B.crumble(3,{gap:2.4,dy:.4,w:4});
    B.plat(14,{gap:2.6,dy:.4,kind:'pad',w:10}).apples(6); B.goal(-6);
  },
});
