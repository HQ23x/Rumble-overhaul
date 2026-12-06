// 2-3 Relic Escape — signature: SWEEPERS (stone bars spinning round a post: jump them as they come round).
// Shape: a long climb UP out of the tomb halls, seen from behind (north), with one short side-on crusher gallery.
// intro: one slow sweeper on a wide floor / develop: sweepers between dart scarabs and steps down / twist: two sweepers
// in one hall + a fast one / conclude: the sunlit gate.
LVX.level('2-3',{name:'2-3 Relic Escape',sub:'Spinning traps guard the way out',theme:'temple',sky:['#ffd08a','#e07a4a'],fog:0xe8b07a,fogN:70,fogF:210,amb:.66},{
  theme:'temple', mood:{top:0x3a2a6a,hor:0xff8a4a,sun:0xff6a30,tint:0xff9050,fog:0xc87050,light:.85}, hint:'2-3 Relic Escape — stone bars spin across the halls. Jump them as they come round!',
  build(B){
    // ---- A: out of the relic chamber, up the steps (behind view)
    B.start(0,0,-2,'N',{w:7});
    B.plat(12,{kind:'brick',w:8}).apples(4);
    B.plat(6,{gap:2.2,dy:1.2,kind:'brick',w:6}).apples(2);
    B.plat(13,{gap:2.2,dy:1.2,kind:'brick',w:6}); B.sweeper(-6.5,{spd:1.2});                                  // first sweeper: slow
    B.plat(9,{gap:2.4,dy:1,kind:'pad',w:8}).apples(2); B.walker(-8,-5.5,{model:'clay',spd:1.4}); B.cp(-2.5);     // CP1
    // ---- B: the hall of sweepers, scarabs over the landings
    B.plat(13,{gap:2.4,kind:'brick',w:6}); B.sweeper(-6.5,{spd:1.6}); B.apples(3);
    B.plat(5,{gap:2.6,dy:.6,kind:'ledge',w:5}); B.bat(1.6,2.4,{model:'scarab',wait:true});
    B.plat(25,{gap:2.4,dy:-.8,kind:'brick',w:6}); B.sweeper(-18,{spd:1.5}); B.sweeper(-6.5,{spd:1.5,phase:1.6}); B.apples(4);
    B.plat(10,{gap:2.4,dy:-.6,kind:'pad',w:8}).apples(2).crate('mystery',-5,{off:-2.5}); B.cp(-3);                 // CP2
    // optional: a crumbling ledge off the west side with the golden apple
    B.branch(B=>{ B.dir('W'); B.c.lat=0; B.c.z+=1.5; B.plat(3,{gap:6.4,dy:.8,kind:'ledge',w:3,apples:false}); B.relic(-1.5); B.apples(2,{h:.4}); });
    // ---- C: the crusher gallery (side view): presses and spike strips along a narrow ledge
    B.turn('E',{gap:2.2,dy:.4,size:8});
    B.plat(14,{kind:'brick',w:5}); B.crusher(-10,{phase:0}); B.crusher(-4,{phase:1.7}); B.apples(3);
    B.plat(7,{gap:2.4,dy:.6,kind:'brick',w:5}); B.spikes(-3.5,2.4,{phase:.5});
    B.plat(9,{gap:2.4,dy:.6,kind:'pad',w:8}).apples(2); B.walker(-8,-5.5,{model:'clay',spd:1.6}); B.cp(-2.5);   // CP3
    // ---- D: the last hall (behind view): a fast sweeper, a step up, two sweepers out of step
    B.turn('N',{gap:2.2,dy:.4,size:8});
    B.plat(13,{kind:'brick',w:6}); B.sweeper(-6.5,{spd:1.9}); B.apples(3);
    B.plat(4,{gap:2.6,dy:.8,kind:'ledge',w:5}); B.bat(1.6,2.4,{model:'bat',wait:true});
    B.plat(25,{gap:2.6,dy:-.4,kind:'brick',w:6}); B.sweeper(-18,{spd:1.7}); B.sweeper(-6.5,{spd:1.7,phase:2.4}); B.apples(4);
    B.plat(9,{gap:2.4,dy:-.4,kind:'pad',w:8}).apples(2); B.cp(-3);                                                 // CP4
    // ---- E: the sunlit gate
    B.plat(10,{gap:2.4,kind:'brick',w:5}); B.spikes(-5,2.4,{phase:.5}); B.apples(3);
    B.crumble(3,{gap:2.4,w:4});
    B.plat(14,{gap:2.4,dy:.6,kind:'brick',w:10}).apples(5); B.goal(-6);
  },
});
