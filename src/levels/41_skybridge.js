// 4-1 Skybridge Rise — signature: UPDRAFTS that carry you up between floating islands, and side gusts.
// intro: one updraft on a wide island / develop: updrafts in a chain, cloud platforms, gusts that push you sideways /
// twist: an updraft that ends beside a blinking cloud / conclude: the sky gate on the highest island.
LVX.level('4-1',{name:'4-1 Skybridge Rise',sub:'Ride the wind to the top',theme:'sky',sky:['#7cc8ff','#e8f6ff'],fog:0xd8ecff,fogN:80,fogF:230,amb:.85},{
  theme:'sky', hint:'4-1 Skybridge Rise — stand still in the swirling wind and it lifts you up!',
  build(B){
    // ---- A: the first islands (north)
    B.start(0,0,-2,'N',{w:6});
    B.plat(12,{kind:'pad',w:9}).apples(4);
    B.plat(6,{gap:2.4,kind:'ledge',w:5}).apples(2);
    B.plat(8,{gap:2.4,dy:.6,kind:'pad',w:7}); B.updraft(-2,{h:8});
    B.plat(8,{gap:.8,dy:6.6,kind:'pad',w:7}).apples(3); B.cp(-6.4); B.walker(-3.6,-.6,{model:'sheep',spd:1.6});                  // CP1
    // ---- B: east along the cloud bridge; gusts blow toward the drop
    B.turn('E',{gap:2.4,dy:.4,size:8});
    B.plat(5,{kind:'cloud',w:5});
    B.plat(10,{gap:2.6,dy:.4,kind:'pad',w:5}); B.push(-6,{toward:1,force:8,phase:0,color:0xffffff}); B.apples(3);
    B.plat(4,{gap:2.6,dy:.6,kind:'cloud',w:4});
    B.plat(4,{gap:2.6,dy:.6,kind:'cloud',w:4}); B.bat(1.4,2.4,{model:'puffmoth',wait:true});
    B.plat(10,{gap:2.6,dy:.4,kind:'pad',w:6}); B.push(-6,{toward:1,force:8,phase:1.6,color:0xffffff});
    B.plat(8,{gap:2.6,dy:.4,kind:'pad',w:7}).apples(2).crate('mystery',-4,{off:-2}); B.cp(-3);                              // CP2
    // ---- C: north up a chain of updrafts
    B.turn('N',{gap:2.4,size:7});
    B.plat(6,{kind:'pad',w:6}); B.updraft(-2,{h:7});
    B.plat(6,{gap:.8,dy:5.6,kind:'pad',w:6}).apples(2); B.updraft(-2,{h:7});
    B.plat(6,{gap:.8,dy:5.6,kind:'pad',w:6}).apples(2);
    B.plat(5,{gap:2.6,dy:.4,kind:'cloud',w:4});
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:8}); B.diver(-8,{model:'owl'}); B.cp(-2.5);                                          // CP3
    // optional: a sky shrine with the golden apple, up a hidden updraft at the back of the island
    B.branch(B=>{ B.c.lat=-3; B.updraft(-6.5,{h:9}); const p=B.pt(-6.5,-3); B.c.x=p.x; B.c.z=p.z; B.dir('W'); B.c.lat=0; B.plat(4,{gap:.9,dy:7.6,kind:'ledge',w:3,apples:false}); B.relic(-2); B.apples(3,{h:.5}); });
    // ---- D: west: blinking storm clouds, a gust
    B.turn('W',{gap:2.4,size:7});
    B.phase(3,{gap:2.4,period:3.2,on:2.2,phase:0,w:3,color:0xf0f6ff,glow:0xbfe6ff});
    B.phase(3,{gap:2.4,period:3.2,on:2.2,phase:-1.1,w:3,color:0xf0f6ff,glow:0xbfe6ff});
    B.plat(10,{gap:2.4,dy:.4,kind:'pad',w:5}); B.push(-5,{toward:1,force:8.5,phase:.8,color:0xffffff}); B.apples(3);
    B.mover(4,{gap:2.6,amp:2.4,spd:1.0,w:4});
    B.plat(9,{gap:2.6,dy:.4,kind:'pad',w:7}).apples(2); B.cp(-3);                                                          // CP4
    // ---- E: north to the sky gate: one last big updraft
    B.turn('N',{gap:2.4,size:7});
    B.plat(6,{kind:'pad',w:6}); B.updraft(-2,{h:9});
    B.plat(5,{gap:.8,dy:7.4,kind:'ledge',w:5}).apples(2);
    B.plat(4,{gap:2.6,dy:.4,kind:'cloud',w:4});
    B.plat(14,{gap:2.6,dy:.4,kind:'pad',w:10}).apples(6); B.goal(-6);
  },
});
