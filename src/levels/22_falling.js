// 2-2 Falling Hall — signature: a hall that COLLAPSES under you. You climb down into the temple's heart.
// intro: crumbling tiles over a short drop / develop: tiles + spikes, a descending stair of crumbles / twist: the floor falls
// away behind you (collapsing bridge) while ledges slide in and out / conclude: a calm descent to the sanctum door.
LVX.level('2-2',{name:'2-2 Falling Hall',sub:'Keep moving, the floor will not wait',theme:'temple',sky:['#f4a15b','#3e2640'],fog:0xc0784a,fogN:60,fogF:180,amb:.56},{
  theme:'temple', mood:{top:0x2a1a2a,hor:0xb06a3a,sun:0xffa060,fog:0x7a4a38,light:.8,tint:0xffa060}, hint:'2-2 Falling Hall — the tiles crumble the moment you land. Keep moving!',
  build(B){
    // ---- A: the high gallery (start high, everything goes down)
    B.start(0,24,-2,'N',{w:6});
    B.plat(12,{kind:'brick',w:8}).apples(4);
    B.crumble(3,{gap:2.2,w:4});
    B.crumble(3,{gap:2.2,dy:-.6,w:4});
    B.crumble(3,{gap:2.2,dy:-.6,w:4});
    B.plat(10,{gap:2.2,dy:-.6,kind:'brick',w:8}).apples(3); B.walker(-8,-2,{model:'scarab'}); B.cp(-2);                     // CP1
    // ---- B: east, the falling stair: spikes on the landings
    B.turn('E',{gap:2.2,dy:-.8,size:8});
    B.plat(10,{kind:'brick',w:5}); B.spikes(-5,2.4,{phase:0}); B.apples(3);
    B.crumble(3,{gap:2.4,dy:-1.4,w:4});
    B.crumble(3,{gap:2.4,dy:-1.4,w:4});
    B.plat(8,{gap:2.4,dy:-1.2,kind:'brick',w:5}); B.spikes(-4,2.2,{phase:1.5}); B.apples(2);
    B.crumble(3,{gap:2.6,dy:-1.2,w:4}); B.bat(1.4,2.4,{model:'bat'});
    B.plat(10,{gap:2.6,dy:-.6,kind:'brick',w:7}).apples(3).crate('mystery',-5,{off:-2}); B.cp(-3);                     // CP2
    // ---- C: north over the pit on sliding ledges
    B.turn('N',{gap:2.2,dy:-.6,size:7});
    B.retract(3,{gap:2.4,phase:0});
    B.retract(3,{gap:2.4,dy:-.6,phase:1.6});
    B.retract(3,{gap:2.4,dy:-.6,phase:3.2});
    B.plat(10,{gap:2.4,dy:-.6,kind:'brick',w:8}).apples(3); B.guard(-8,-2,{model:'sentinel'}); B.cp(-2);                    // CP3
    // ---- D: west across the collapsing bridge
    B.turn('W',{gap:2.2,dy:-.8,size:7});
    B.plat(4,{kind:'brick',w:5});
    B.bridge(34,{gap:.4,gaps:[9,10,20,27,28],speed:5.4,delay:.9}); B.apples(6);
    B.plat(10,{gap:.6,dy:0,kind:'brick',w:7}).apples(2); B.cp(-3);                                                     // CP4
    // optional: a crate alcove below the bridge exit (drop down)
    B.branch(B=>{ B.plat(5,{gap:-9,dy:-3.4,kind:'brick',w:3,off:-5.6,apples:false}); B.crate('basic',-3,{off:-5.6}).crate('basic',-1.5,{off:-5.6}).crate('mystery',-3,{off:-5.6,stack:1}); });
    // ---- E: down to the sanctum: crumbles and a last slide of ledges, then the door
    B.turn('N',{gap:2.2,dy:-.6,size:7});
    B.crumble(3,{gap:2.2,dy:-.8,w:4});
    B.plat(5,{gap:2.2,dy:-.8,kind:'brick',w:5}).apples(2); B.fire(-2.5,{phase:.6});
    B.retract(3,{gap:2.4,dy:-.6,phase:.5});
    B.crumble(3,{gap:2.4,dy:-.8,w:4});
    B.plat(14,{gap:2.4,dy:-.6,kind:'brick',w:10}).apples(6); B.goal(-6);
  },
});
