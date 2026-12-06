// ---------------- UI v2: graphics Low–Ultra, FPS counter, How to Play, level select fix, small menu polish ----------------
(function(){
const $=id=>document.getElementById(id);
const css=`
/* level select: rows were squeezed to 12 px inside the fixed-height scroller, so cards and world headers overlapped */
#levelGrid{grid-auto-rows:max-content!important; align-content:start!important;}
#levelGrid .levelCard{min-height:max-content!important; align-items:center;}
#levelGrid > div:not(.levelCard){min-height:max-content;}
/* graphics + fps */
#fpsMeter{position:fixed; left:50%; top:max(6px,env(safe-area-inset-top)); transform:translateX(-50%); z-index:60; pointer-events:none;
  font:800 12px/1 var(--g-body,system-ui); color:#fff; letter-spacing:.04em; padding:5px 10px 5px 8px; border-radius:999px;
  background:rgba(20,8,26,.62); box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),0 4px 12px rgba(0,0,0,.25); display:none; align-items:center; gap:7px; backdrop-filter:blur(6px);}
#fpsMeter.on{display:flex;} #fpsMeter i{width:8px; height:8px; border-radius:50%; background:#5ef08a; box-shadow:0 0 8px currentColor; display:block;}
#fpsMeter small{opacity:.6; font-weight:700; text-transform:uppercase;}
#settings .setting label{display:flex!important; flex-direction:column; align-items:flex-start; text-align:left!important;}
.setting .hint{display:block; font-size:11px; opacity:.6; font-weight:600; margin-top:2px; letter-spacing:0; text-transform:none;}
#quality{min-width:150px;}
/* how to play */
#how .panel.how2{width:min(820px,96vw)!important; max-height:calc(100dvh - 16px)!important; padding:12px 16px 10px!important; display:flex!important; flex-direction:column; gap:8px; text-align:left;}
.how2 .hhead{display:flex; align-items:center; gap:12px;}
.how2 .hhead h2{margin:0!important; font-size:24px!important; white-space:nowrap;}
.how2 .tabs{display:flex; gap:6px; margin-left:auto; flex-wrap:wrap; justify-content:flex-end;}
.how2 .tab{font:400 14px/1 var(--g-disp); letter-spacing:.04em; color:#fff; padding:8px 13px; border-radius:999px; border:0; cursor:pointer;
  background:rgba(255,255,255,.08); box-shadow:inset 0 0 0 1px rgba(255,255,255,.14); transition:background .15s,transform .15s;}
.how2 .tab:hover{transform:translateY(-1px);} .how2 .tab.on{background:linear-gradient(180deg,var(--g-gold,#ffb46a),var(--g-gold2,#ff6f5b)); color:var(--g-ink,#2a0a24); box-shadow:0 4px 12px rgba(255,111,91,.35);}
.how2 .pages{flex:1; min-height:0; overflow-y:auto; padding-right:4px;}
.how2 .page{display:none; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:8px; animation:howIn .25s ease;}
.how2 .page.on{display:grid;} @keyframes howIn{from{opacity:0; transform:translateY(6px)} to{opacity:1; transform:none}}
.how2 .card{display:flex; gap:10px; align-items:flex-start; padding:9px 11px; border-radius:14px; background:linear-gradient(160deg,rgba(255,255,255,.11),rgba(255,255,255,.03));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 6px 16px rgba(0,0,0,.22);}
.how2 .card.wide{grid-column:1/-1;}
.how2 .ic{flex:0 0 42px; height:42px; border-radius:12px; display:grid; place-items:center; background:rgba(0,0,0,.25); box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);}
.how2 .ic svg{width:30px; height:30px;}
.how2 .card b{display:block; font:400 16px/1.15 var(--g-disp); letter-spacing:.03em; color:#fff; margin-bottom:2px;}
.how2 .card p{margin:0!important; font-size:13px; line-height:1.35; opacity:.82;}
.how2 kbd{display:inline-block; min-width:20px; padding:2px 6px; margin:1px 1px; border-radius:6px; font:800 11px/1.3 var(--g-body,system-ui); text-align:center; color:#2a0a24;
  background:linear-gradient(180deg,#fff,#e6dcef); box-shadow:inset 0 -2px 0 rgba(0,0,0,.18);}
.how2 .foot{display:flex; align-items:center; gap:10px;} .how2 .foot .note{font-size:12px; opacity:.6; margin-right:auto;}
/* overlays: dim + blur the game behind pause / complete / game over so titles read on bright skies */
#pause,#complete,#gameover,#settings,#how,#levels{background:radial-gradient(120% 95% at 50% 42%,rgba(36,12,46,.30),rgba(10,3,16,.80))!important; backdrop-filter:blur(6px) saturate(1.08); -webkit-backdrop-filter:blur(6px) saturate(1.08);}
#pause .logo h1,#complete h1,#complete h2,#gameover .logo h1{text-shadow:0 4px 0 rgba(90,20,40,.55),0 10px 30px rgba(0,0,0,.45)!important;}
/* menu */
#menu .tagline span{display:none;}
`;
const st=document.createElement('style'); st.id='lvxUI'; st.textContent=css; document.head.appendChild(st);

/* ---------- inline icons (simple, flat, readable at 30 px) ---------- */
const I={
  stick:'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#ffffff22" stroke="#fff8" stroke-width="2"/><circle cx="19" cy="13" r="6" fill="#c4a2ff"/></svg>',
  keys:'<svg viewBox="0 0 32 32"><rect x="12" y="5" width="8" height="8" rx="2" fill="#fff"/><rect x="3" y="15" width="8" height="8" rx="2" fill="#fff"/><rect x="12" y="15" width="8" height="8" rx="2" fill="#fff"/><rect x="21" y="15" width="8" height="8" rx="2" fill="#fff"/></svg>',
  pad:'<svg viewBox="0 0 32 32"><path d="M8 11h16a6 6 0 0 1 6 6v2a5 5 0 0 1-9 3l-1-1h-8l-1 1a5 5 0 0 1-9-3v-2a6 6 0 0 1 6-6z" fill="#fff"/><circle cx="23" cy="16" r="2" fill="#ff6f5b"/><path d="M9 14v6M6 17h6" stroke="#2a0a24" stroke-width="2"/></svg>',
  jump:'<svg viewBox="0 0 32 32"><path d="M6 26h20" stroke="#fff8" stroke-width="2"/><path d="M8 24C10 8 22 8 24 24" fill="none" stroke="#ffb46a" stroke-width="3" stroke-dasharray="3 3"/><circle cx="16" cy="10" r="4" fill="#fff"/></svg>',
  djump:'<svg viewBox="0 0 32 32"><path d="M4 27C6 16 12 15 14 20C16 8 26 6 28 27" fill="none" stroke="#ffb46a" stroke-width="3" stroke-dasharray="3 3"/><circle cx="14" cy="18" r="3" fill="#fff"/><circle cx="21" cy="8" r="3" fill="#fff"/></svg>',
  spin:'<svg viewBox="0 0 32 32"><path d="M16 4a12 12 0 1 1-11 7" fill="none" stroke="#c4a2ff" stroke-width="3"/><path d="M2 8l4 4 4-5" fill="none" stroke="#c4a2ff" stroke-width="3"/><circle cx="16" cy="16" r="4" fill="#fff"/></svg>',
  slide:'<svg viewBox="0 0 32 32"><path d="M3 25h26" stroke="#fff8" stroke-width="2"/><ellipse cx="17" cy="21" rx="7" ry="3.5" fill="#fff"/><path d="M4 17h6M3 21h5" stroke="#ffb46a" stroke-width="2"/></svg>',
  stomp:'<svg viewBox="0 0 32 32"><path d="M16 3v11M11 9l5 5 5-5" fill="none" stroke="#ffb46a" stroke-width="3"/><ellipse cx="16" cy="24" rx="10" ry="5" fill="#7ad36a"/><circle cx="12" cy="23" r="1.6" fill="#2a0a24"/><circle cx="20" cy="23" r="1.6" fill="#2a0a24"/></svg>',
  shell:'<svg viewBox="0 0 32 32"><path d="M5 22a11 9 0 0 1 22 0z" fill="#8a9bb0"/><path d="M9 16l2-5M16 13V7M23 16l-2-5" stroke="#dfe6ee" stroke-width="2.5"/><path d="M4 22h24" stroke="#fff" stroke-width="2"/></svg>',
  crate:'<svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="3" fill="#c98a4a"/><path d="M5 5l22 22M27 5L5 27" stroke="#8a5428" stroke-width="3"/><rect x="5" y="5" width="22" height="22" rx="3" fill="none" stroke="#8a5428" stroke-width="2.5"/></svg>',
  metal:'<svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="3" fill="#9aa6b4"/><rect x="5" y="5" width="22" height="22" rx="3" fill="none" stroke="#5d6874" stroke-width="2.5"/><circle cx="9.5" cy="9.5" r="1.6" fill="#5d6874"/><circle cx="22.5" cy="9.5" r="1.6" fill="#5d6874"/><circle cx="9.5" cy="22.5" r="1.6" fill="#5d6874"/><circle cx="22.5" cy="22.5" r="1.6" fill="#5d6874"/></svg>',
  bounce:'<svg viewBox="0 0 32 32"><rect x="5" y="9" width="22" height="18" rx="3" fill="#5ab4ff"/><path d="M10 9V5M16 9V3M22 9V5" stroke="#fff" stroke-width="2.5"/><path d="M11 18l5-5 5 5" fill="none" stroke="#fff" stroke-width="3"/></svg>',
  mystery:'<svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="3" fill="#ffcf4a"/><text x="16" y="23" text-anchor="middle" font-size="17" font-weight="900" fill="#7a4a00" font-family="system-ui">?</text></svg>',
  cp:'<svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="3" fill="#2f8f7a"/><text x="16" y="22.5" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" font-family="system-ui">C</text></svg>',
  crumble:'<svg viewBox="0 0 32 32"><path d="M4 12h24v5H4z" fill="#c9a77a"/><path d="M12 12l2 5M20 12l-3 5" stroke="#6b4a2a" stroke-width="2"/><path d="M7 22l2 2M16 22v4M24 22l-2 3" stroke="#c9a77a" stroke-width="2.5"/></svg>',
  blink:'<svg viewBox="0 0 32 32"><rect x="4" y="12" width="24" height="8" rx="2" fill="none" stroke="#80e8ff" stroke-width="2.5" stroke-dasharray="4 3"/><path d="M8 7l2 3M16 5v4M24 7l-2 3" stroke="#80e8ff" stroke-width="2"/></svg>',
  spikes:'<svg viewBox="0 0 32 32"><path d="M3 26h26" stroke="#888" stroke-width="3"/><path d="M5 25l3-12 3 12M13 25l3-14 3 14M21 25l3-12 3 12" fill="#e8e8e8"/></svg>',
  fire:'<svg viewBox="0 0 32 32"><path d="M16 3c2 6 8 8 8 15a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 1 5 3 5-1-5 0-9 1-12z" fill="#ff7a3a"/><path d="M16 15c1 3 4 4 4 7a4 4 0 0 1-8 0c0-2 2-4 4-7z" fill="#ffd25a"/></svg>',
  crusher:'<svg viewBox="0 0 32 32"><rect x="7" y="3" width="18" height="12" rx="2" fill="#8d96a3"/><path d="M16 15v3M12 19l-2 3M20 19l2 3" stroke="#ffb46a" stroke-width="2.5"/><path d="M4 28h24" stroke="#fff8" stroke-width="2"/></svg>',
  blade:'<svg viewBox="0 0 32 32"><path d="M16 2v16" stroke="#aaa" stroke-width="2"/><path d="M6 18a10 10 0 0 0 20 0z" fill="#d8dde3"/><path d="M3 14q3 6 0 10M29 14q-3 6 0 10" fill="none" stroke="#ffb46a" stroke-width="2"/></svg>',
  belt:'<svg viewBox="0 0 32 32"><rect x="3" y="12" width="26" height="9" rx="4.5" fill="#444"/><path d="M9 14.5l3 2-3 2M16 14.5l3 2-3 2M23 14.5l3 2-3 2" fill="none" stroke="#ffcf4a" stroke-width="2"/></svg>',
  sink:'<svg viewBox="0 0 32 32"><ellipse cx="16" cy="20" rx="13" ry="6" fill="#b48a52"/><ellipse cx="16" cy="20" rx="7" ry="3" fill="#7a5a30"/><path d="M16 6v8M12 10l4 4 4-4" fill="none" stroke="#fff" stroke-width="2.5"/></svg>',
  lift:'<svg viewBox="0 0 32 32"><path d="M8 26V8M24 26V8" stroke="#fff6" stroke-width="2"/><rect x="5" y="15" width="22" height="5" rx="2" fill="#ffb46a"/><path d="M16 4l-3 4h6zM16 30l-3-4h6z" fill="#fff"/></svg>',
  gust:'<svg viewBox="0 0 32 32"><path d="M4 11h15a4 4 0 1 0-4-4M4 17h21a4 4 0 1 1-4 4M4 23h10" fill="none" stroke="#c4e8ff" stroke-width="2.5" stroke-linecap="round"/></svg>',
  dark:'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#140a1e"/><circle cx="16" cy="16" r="6" fill="#ffd25a"/><circle cx="16" cy="16" r="10" fill="none" stroke="#ffd25a55" stroke-width="3"/></svg>',
  heart:'<svg viewBox="0 0 32 32"><path d="M16 27S4 19 4 11a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 8-12 16-12 16z" fill="#ff4b5c"/></svg>',
  flag:'<svg viewBox="0 0 32 32"><path d="M8 29V4" stroke="#fff" stroke-width="2.5"/><path d="M9 5h16l-4 5 4 5H9z" fill="#ffb46a"/></svg>',
  star:'<svg viewBox="0 0 32 32"><path d="M16 3l4 8.5 9 1-6.8 6.2 1.9 9L16 23l-8.1 4.7 1.9-9L3 12.5l9-1z" fill="#ffcf4a"/></svg>',
  cam:'<svg viewBox="0 0 32 32"><rect x="4" y="10" width="18" height="13" rx="3" fill="#fff"/><path d="M22 14l7-4v13l-7-4z" fill="#fff"/><circle cx="13" cy="16.5" r="3.5" fill="#2a0a24"/></svg>',
};
const card=(ic,t,p,wide)=>`<div class="card${wide?' wide':''}"><div class="ic">${I[ic]}</div><div><b>${t}</b><p>${p}</p></div></div>`;
const PAGES=[
  ['Controls',[
    card('keys','Keyboard','Move <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrows · Jump <kbd>Space</kbd> · Spin <kbd>X</kbd>/<kbd>Shift</kbd> · Slide <kbd>C</kbd>/<kbd>Ctrl</kbd> · Pause <kbd>Esc</kbd>'),
    card('stick','Touch','Left thumb: the stick moves you in any direction — push it sideways to step off a ledge. Right thumb: big Jump, Spin and Slide buttons.'),
    card('pad','Gamepad','Left stick moves · <kbd>A</kbd> jump · <kbd>X</kbd>/<kbd>RB</kbd> spin · <kbd>B</kbd> slide.'),
    card('cam','Camera','The camera never turns: on east–west paths you see the level from the side, on paths heading away from you it follows from behind. Up on the stick is always "away".'),
  ]],
  ['Moves',[
    card('jump','Jump','Tap for a hop, hold for full height (about 3 m). You can still jump a split second after running off an edge.'),
    card('djump','Double jump','Press Jump again in the air for a second, smaller boost — use it to fix a short jump.'),
    card('spin','Spin','A quick whirl that smashes crates and knocks out enemies next to you. Works in the air too.'),
    card('slide','Slide','A fast low dash along the ground — a quick burst of speed.'),
    card('stomp','Stomp','Land on an enemy from above to flatten it and bounce up high.'),
    card('shell','Armoured enemies','Spiky or shelled enemies bounce you off when stomped — spin them instead.'),
  ]],
  ['Crates',[
    card('crate','Wooden crate','Jump on it or spin it to break it open for goodies.'),
    card('metal','Metal crate','Too tough to jump through — only a spin breaks it.'),
    card('bounce','Bounce crate','Never breaks. Jump on it for a big launch, usually to something up high.'),
    card('mystery','Mystery crate','Could hold a bundle of goodies — or an extra life.'),
    card('cp','Checkpoint','Break it (or just run past the marker) and you restart here if you fall.'),
    card('heart','Health & lives','Three hits cost a life. Falling off the world costs a life too. Lives come back from mystery crates.'),
  ]],
  ['Hazards',[
    card('crumble','Crumbling ground','Shakes, then drops a moment after you land. Keep moving — it comes back.'),
    card('blink','Blinking platforms','A glowing outline means it is about to appear; flicker means it is about to vanish.'),
    card('spikes','Spikes & fire','Plates rattle and vents glow just before they fire. Wait for the warning to pass, then go.'),
    card('crusher','Crushers & blades','Watch the rhythm. Go right after a crusher lifts or a blade swings past.'),
    card('belt','Conveyor belts','Arrows show the direction. Running with a belt is fast; against it is slow.'),
    card('sink','Sinking pads','Quicksand, slush and mud pull you down. Don\'t stand still on them.'),
    card('lift','Lifts, gears & movers','They carry you. Wait until one arrives on a solid step, never on a sinking or blinking tile.'),
    card('gust','Wind, steam & geysers','Gusts push you sideways; updrafts and geysers throw you up. Streaks in the air warn you first.'),
    card('dark','Dark levels','Light the crystal or lantern plates to reveal the path ahead.'),
  ]],
  ['Goals',[
    card('flag','Reach the goal','Every level ends at the gate. Find your way there — there is often a harder high road and an easier low road.'),
    card('star','Stars','Up to three stars per level: the more goodies you collect and crates you smash, the more stars you earn.'),
    card('crate','Bonus stashes','Wide platforms often hide a stash of crates at the far edge, and bounce crates lead to treats up high.'),
  ]],
];
function buildHow(){ const sc=$('how'); if(!sc) return; const pnl=sc.querySelector('.panel'); if(!pnl||pnl.classList.contains('how2')) return;
  pnl.className='panel how2';
  pnl.innerHTML=`<div class="hhead"><h2>How to Play</h2><div class="tabs">${PAGES.map((p,i)=>`<button class="tab${i?'':' on'}" data-i="${i}">${p[0]}</button>`).join('')}</div></div>
    <div class="pages">${PAGES.map((p,i)=>`<div class="page${i?'':' on'}">${p[1].join('')}</div>`).join('')}</div>
    <div class="foot"><span class="note">Tip: press ← / → to change pages</span><button class="btn small" id="howBack">‹ Back</button></div>`;
  const tabs=[...pnl.querySelectorAll('.tab')], pages=[...pnl.querySelectorAll('.page')];
  const show=i=>{ i=(i+tabs.length)%tabs.length; tabs.forEach((t,k)=>t.classList.toggle('on',k===i)); pages.forEach((p,k)=>p.classList.toggle('on',k===i)); pnl.querySelector('.pages').scrollTop=0; pnl.dataset.i=i; };
  tabs.forEach((t,i)=>t.onclick=()=>show(i));
  addEventListener('keydown',e=>{ if(sc.classList.contains('hidden')) return; if(e.key==='ArrowRight') show((+pnl.dataset.i||0)+1); else if(e.key==='ArrowLeft') show((+pnl.dataset.i||0)-1); else if(e.key==='Escape') $('howBack').click(); });
  $('howBack').onclick=()=>Game.showScreen('menu'); }

/* ---------- settings: Low–Ultra + FPS counter ---------- */
function buildSettings(){ const q=$('quality'); if(!q||q.dataset.v2) return; q.dataset.v2=1;
  const L={auto:'Auto',low:'Low',med:'Medium',high:'High',ultra:'Ultra'}; [...q.options].forEach(o=>{ if(L[o.value]) o.textContent=L[o.value]; });
  const lab=q.closest('.setting')&&q.closest('.setting').querySelector('label'); const hint=document.createElement('span'); hint.className='hint';
  const H={auto:'picks Medium on phones, High on computers',low:'fastest: fewer props, no shadows',med:'balanced: soft bloom, lighter scenery',high:'shadows, full scenery, detail shaders',ultra:'everything, sharper and denser'};
  const upd=()=>{ hint.textContent=H[q.value]||''; }; if(lab){ lab.textContent='Graphics'; lab.appendChild(hint); } q.addEventListener('change',upd); upd();
  const back=$('settingsBack'); const row=document.createElement('div'); row.className='setting'; row.innerHTML='<label>FPS Counter<span class="hint">frames per second, top of the screen</span></label><div class="toggle" id="tgFps"></div>';
  const qs=q.closest('.setting'); qs.parentNode.insertBefore(row,qs);
  const tg=$('tgFps'); tg.classList.toggle('on',!!S.fps); tg.onclick=()=>{ S.fps=!S.fps; tg.classList.toggle('on',!!S.fps); persist(); meter(); }; }
let fm=null, fN=0, fT=0, fLast=0;
function meter(){ if(!fm){ fm=document.createElement('div'); fm.id='fpsMeter'; fm.innerHTML='<i></i><span>-- FPS</span><small></small>'; document.body.appendChild(fm); } fm.classList.toggle('on',!!S.fps); }
function tick(now){ requestAnimationFrame(tick); if(!S.fps||!fm) return; fN++; if(!fT) fT=now; if(now-fT>=500){ const f=fN*1000/(now-fT); fN=0; fT=now;
    fm.children[1].textContent=Math.round(f)+' FPS'; fm.children[2].textContent=({low:'Low',med:'Medium',high:'High',ultra:'Ultra'})[(window.GFX&&GFX.tier)||'high']||'';
    fm.children[0].style.background=f>=50?'#5ef08a':f>=30?'#ffcf4a':'#ff5b6a'; fm.children[0].style.color=fm.children[0].style.background; } }
function init(){ try{ buildHow(); }catch(e){ console.warn('[UI] how',e); } try{ buildSettings(); }catch(e){ console.warn('[UI] settings',e); } try{ meter(); }catch(e){} requestAnimationFrame(tick); }
if(document.readyState==='loading') addEventListener('DOMContentLoaded',init); else init();
})();
