// ---------------- UI v3 ("UX3"): a full redesign of the front end ----------------
// Main menu, level select (world rail + level cards), settings (tabs + segmented graphics picker + FPS counter), How to Play,
// pause side panel, results card, game over, plus a HUD / touch-button restyle. The engine's screens and buttons stay (their
// handlers hold the game logic); each screen gets a .ux layer on top and the legacy children are hidden (.ux-on).
(function(){
const $=id=>document.getElementById(id);
{ const l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap'; document.head.appendChild(l); }
const css=`
:root{ --ux-f:'Fredoka','Nunito','Segoe UI',system-ui,sans-serif; --ux-logo:'Lilita One','Fredoka',system-ui,sans-serif;
  --ux-ink:#0b1020; --ux-glass:rgba(12,17,33,.74); --ux-glass2:rgba(22,29,52,.82); --ux-line:rgba(255,255,255,.10); --ux-line2:rgba(255,255,255,.18);
  --ux-text:#f6f1e7; --ux-dim:rgba(246,241,231,.62); --ux-acc:#ffc145; --ux-acc2:#ff7a3d; --ux-cool:#6fd6ff; --ux-good:#6ff0a0; --ux-bad:#ff5d6c;
  --ux-r:16px; --ux-pad:max(14px,env(safe-area-inset-left)); }
/* ---------- shell ---------- */
.screen.ux-on{ background:none!important; padding:0!important; display:block; overflow:hidden!important; }
:is(#menu,#levels,#settings,#how,#pause,#complete,#gameover).ux-on > :not(.ux){ display:none!important; }
.screen.ux-on.hidden{ display:none!important; }
.ux{ position:absolute; inset:0; font-family:var(--ux-f); color:var(--ux-text); letter-spacing:.01em; text-align:left; -webkit-font-smoothing:antialiased; user-select:none; -webkit-user-select:none; }
.ux *{ box-sizing:border-box; }
.ux button{ font-family:inherit; color:inherit; border:0; background:none; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.ux svg{ display:block; }
.ux-dim{ position:absolute; inset:0; background:radial-gradient(120% 100% at 50% 40%,rgba(8,12,26,.45),rgba(4,6,14,.88)); backdrop-filter:blur(7px) saturate(1.1); -webkit-backdrop-filter:blur(7px) saturate(1.1); }
.ux-in > *:not(.ux-dim){ animation:uxIn .38s cubic-bezier(.2,.9,.25,1) both; }
@keyframes uxIn{ from{ opacity:0; transform:translateY(10px) scale(.985); } to{ opacity:1; transform:none; } }
.ux-kicker{ font-size:11px; font-weight:600; letter-spacing:.32em; text-transform:uppercase; color:var(--ux-acc); }
.ux-glass{ background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,0) 40%),var(--ux-glass); border:1px solid var(--ux-line); border-radius:var(--ux-r);
  box-shadow:0 18px 50px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.08); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); }
/* buttons */
.ux-btn{ display:inline-flex; align-items:center; justify-content:center; gap:8px; height:42px; padding:0 18px; border-radius:12px; font-size:15px; font-weight:600; letter-spacing:.02em;
  background:rgba(255,255,255,.07); box-shadow:inset 0 0 0 1px var(--ux-line2); transition:transform .14s,background .14s,box-shadow .14s; white-space:nowrap; }
.ux-btn svg{ width:18px; height:18px; }
.ux-btn:hover,.ux-btn:focus-visible{ background:rgba(255,255,255,.13); transform:translateY(-1px); outline:none; }
.ux-btn:active{ transform:translateY(1px) scale(.98); }
.ux-btn.pri{ color:#2b1300; background:linear-gradient(180deg,#ffd77a,var(--ux-acc) 45%,var(--ux-acc2)); box-shadow:0 8px 22px rgba(255,140,50,.35),inset 0 1px 0 rgba(255,255,255,.6),inset 0 -2px 0 rgba(150,60,0,.35); }
.ux-btn.pri:hover,.ux-btn.pri:focus-visible{ background:linear-gradient(180deg,#ffe29a,#ffcb5a 45%,#ff8a4d); }
.ux-icon{ width:40px; height:40px; padding:0; border-radius:12px; }
/* list menu (main menu + pause) */
.ux-list{ display:flex; flex-direction:column; gap:6px; }
.ux-item{ position:relative; display:flex; align-items:center; gap:12px; width:100%; min-height:46px; padding:6px 14px 6px 8px; border-radius:14px; text-align:left;
  transition:background .16s,transform .16s; }
.ux-item i{ flex:none; width:34px; height:34px; border-radius:10px; display:grid; place-items:center; background:rgba(255,255,255,.07); box-shadow:inset 0 0 0 1px var(--ux-line); transition:background .16s; }
.ux-item i svg{ width:18px; height:18px; }
.ux-item span{ display:flex; flex-direction:column; min-width:0; }
.ux-item b{ font-size:18px; font-weight:600; line-height:1.1; }
.ux-item small{ font-size:12px; color:var(--ux-dim); font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ux-item::after{ content:''; position:absolute; left:-2px; top:50%; width:4px; height:0; border-radius:4px; background:var(--ux-acc); transform:translateY(-50%); transition:height .18s; }
.ux-item:hover,.ux-item:focus-visible,.ux-item.sel{ background:rgba(255,255,255,.08); outline:none; transform:translateX(4px); }
.ux-item:hover::after,.ux-item:focus-visible::after,.ux-item.sel::after{ height:60%; }
.ux-item.pri i{ background:linear-gradient(180deg,#ffd77a,var(--ux-acc2)); box-shadow:0 6px 16px rgba(255,140,50,.4); color:#2b1300; }
.ux-item.pri b{ font-size:21px; }
/* ---------- main menu: a still picture (owner: no moving map behind the home screen for now) ---------- */
body.ux-still #menu,body.ux-still #levels,body.ux-still #settings,body.ux-still #how{ background:#0b1020 var(--ux-bgimg) center 45%/cover no-repeat!important; }
.ux-menu .ux-scrim{ position:absolute; inset:0; background:linear-gradient(90deg,rgba(6,10,22,.86) 0%,rgba(6,10,22,.62) 30%,rgba(6,10,22,0) 58%),linear-gradient(0deg,rgba(6,10,22,.55),transparent 30%); pointer-events:none; }
.ux-menu .ux-left{ position:absolute; left:calc(var(--ux-pad) + 10px); top:0; bottom:0; width:min(330px,42vw); display:flex; flex-direction:column; justify-content:center; gap:clamp(10px,3vh,26px); }
.ux-logo{ line-height:.84; }
.ux-logo .w{ font-family:var(--ux-logo); font-size:clamp(46px,9.5vh,96px); letter-spacing:.01em; background:linear-gradient(180deg,#fff6d8 0%,#ffd06a 48%,#ff8a3d 100%); -webkit-background-clip:text; background-clip:text; color:transparent;
  filter:drop-shadow(0 3px 0 #5a1d08) drop-shadow(0 10px 22px rgba(0,0,0,.45)); }
.ux-logo .w2{ margin-left:.55em; }
.ux-logo .s{ margin-top:8px; font-size:12px; font-weight:600; letter-spacing:.42em; color:var(--ux-cool); text-shadow:0 2px 8px rgba(0,0,0,.6); }
.ux-menu .ux-corner{ position:absolute; right:calc(var(--ux-pad) + 6px); bottom:max(12px,env(safe-area-inset-bottom)); display:flex; gap:8px; align-items:center; }
.ux-prog{ display:flex; align-items:center; gap:10px; padding:8px 14px; font-size:13px; font-weight:600; }
.ux-prog svg{ width:18px; height:18px; }
.ux-bar{ width:90px; height:6px; border-radius:6px; background:rgba(255,255,255,.12); overflow:hidden; }
.ux-bar i{ display:block; height:100%; border-radius:6px; background:linear-gradient(90deg,var(--ux-acc),var(--ux-acc2)); }
/* ---------- full-screen pages (levels / settings / how) ---------- */
.ux-page{ position:absolute; inset:0; display:flex; flex-direction:column; padding:max(10px,env(safe-area-inset-top)) var(--ux-pad) max(10px,env(safe-area-inset-bottom)); gap:10px; }
.ux-top{ display:flex; align-items:center; gap:12px; min-height:40px; }
.ux-top h2{ margin:0; font-size:22px; font-weight:600; letter-spacing:.02em; }
.ux-top .ux-chip{ margin-left:auto; }
.ux-chip{ display:flex; align-items:center; gap:8px; height:32px; padding:0 12px; border-radius:10px; font-size:13px; font-weight:600; background:rgba(255,255,255,.07); box-shadow:inset 0 0 0 1px var(--ux-line); }
.ux-chip svg{ width:15px; height:15px; }
.ux-body{ flex:1; min-height:0; display:flex; gap:12px; }
.ux-rail{ flex:none; width:clamp(170px,24vw,250px); overflow-y:auto; display:flex; flex-direction:column; gap:5px; padding:6px; scrollbar-width:none; }
.ux-rail::-webkit-scrollbar{ display:none; }
.ux-tab{ display:flex; align-items:center; gap:10px; width:100%; min-height:40px; padding:6px 10px; border-radius:11px; text-align:left; font-size:14px; font-weight:500; color:var(--ux-dim); transition:background .15s,color .15s; }
.ux-tab svg{ width:18px; height:18px; flex:none; opacity:.8; }
.ux-tab:hover,.ux-tab:focus-visible{ background:rgba(255,255,255,.06); color:var(--ux-text); outline:none; }
.ux-tab.on{ background:rgba(255,255,255,.11); color:var(--ux-text); box-shadow:inset 3px 0 0 var(--ux-acc); }
.ux-main{ flex:1; min-width:0; display:flex; flex-direction:column; overflow:hidden; }
/* level select */
.ux-world{ display:flex; align-items:center; gap:10px; width:100%; padding:5px; border-radius:12px; text-align:left; transition:background .15s; }
.ux-world .th{ flex:none; width:58px; height:38px; border-radius:8px; background:#223 center/cover; box-shadow:inset 0 0 0 1px rgba(255,255,255,.15); filter:saturate(.75) brightness(.8); transition:filter .15s; }
.ux-world b{ display:block; font-size:13.5px; font-weight:600; line-height:1.15; color:var(--ux-dim); }
.ux-world small{ display:flex; align-items:center; gap:4px; font-size:11.5px; color:var(--ux-dim); font-weight:500; }
.ux-world small svg{ width:11px; height:11px; }
.ux-world:hover,.ux-world:focus-visible{ background:rgba(255,255,255,.06); outline:none; }
.ux-world.on{ background:rgba(255,255,255,.11); box-shadow:inset 3px 0 0 var(--ux-acc); }
.ux-world.on .th{ filter:none; } .ux-world.on b{ color:var(--ux-text); }
.ux-banner{ position:relative; flex:none; height:clamp(78px,24vh,150px); border-radius:var(--ux-r); background:#223 center 35%/cover; overflow:hidden; box-shadow:0 12px 30px rgba(0,0,0,.35),inset 0 0 0 1px rgba(255,255,255,.12); }
.ux-banner::before{ content:''; position:absolute; inset:0; background:linear-gradient(90deg,rgba(6,10,22,.85),rgba(6,10,22,.25) 60%,rgba(6,10,22,0)),linear-gradient(0deg,rgba(6,10,22,.5),transparent 60%); }
.ux-banner .t{ position:absolute; left:18px; bottom:12px; }
.ux-banner .t b{ display:block; font-size:clamp(22px,4.4vh,36px); font-weight:600; line-height:1.05; text-shadow:0 3px 12px rgba(0,0,0,.5); }
.ux-banner .ux-chip{ position:absolute; right:12px; bottom:12px; background:rgba(6,10,22,.55); backdrop-filter:blur(6px); }
.ux-cards{ flex:1; min-height:0; display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); grid-auto-rows:minmax(0,1fr); gap:10px; padding-top:10px; overflow-y:auto; scrollbar-width:none; }
.ux-cards::-webkit-scrollbar{ display:none; }
.ux-card{ position:relative; display:flex; flex-direction:column; gap:4px; min-height:120px; padding:12px 12px 10px; border-radius:var(--ux-r); text-align:left;
  background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02)),var(--ux-glass2); box-shadow:inset 0 0 0 1px var(--ux-line),0 10px 24px rgba(0,0,0,.28); transition:transform .16s,box-shadow .16s; overflow:hidden; }
.ux-card:hover,.ux-card:focus-visible{ transform:translateY(-3px); box-shadow:inset 0 0 0 1.5px var(--ux-acc),0 16px 30px rgba(0,0,0,.4); outline:none; }
.ux-card .code{ font-size:28px; font-weight:700; line-height:1; color:var(--ux-acc); }
.ux-card .nm{ font-size:15px; font-weight:600; line-height:1.15; }
.ux-card .sb{ font-size:11.5px; line-height:1.3; color:var(--ux-dim); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.ux-card .ft{ margin-top:auto; display:flex; align-items:center; gap:8px; padding-top:6px; }
.ux-card .ft .tm{ margin-left:auto; font-size:12px; color:var(--ux-dim); font-weight:500; }
.ux-card .new{ position:absolute; top:10px; right:10px; font-size:10px; font-weight:600; letter-spacing:.14em; padding:3px 7px; border-radius:6px; background:var(--ux-cool); color:#062030; }
.ux-card.boss{ background:linear-gradient(180deg,rgba(255,90,90,.18),rgba(255,90,90,.03)),var(--ux-glass2); }
.ux-card.boss .code{ color:#ff8a7a; }
.ux-stars3{ display:flex; gap:2px; } .ux-stars3 svg{ width:16px; height:16px; }
.ux-st path{ fill:rgba(255,255,255,.16); } .ux-st.on path{ fill:var(--ux-acc); }
/* settings + how */
.ux-pane{ flex:1; min-width:0; overflow-y:auto; padding:6px 4px 6px 2px; scrollbar-width:thin; }
.ux-row{ display:flex; align-items:center; gap:14px; min-height:56px; padding:8px 14px; border-radius:12px; }
.ux-row + .ux-row{ box-shadow:0 -1px 0 var(--ux-line); border-radius:0; }
.ux-row .lb{ flex:1; min-width:0; }
.ux-row .lb b{ display:block; font-size:15px; font-weight:600; }
.ux-row .lb small{ display:block; font-size:12px; color:var(--ux-dim); }
.ux-sw{ position:relative; flex:none; width:50px; height:28px; border-radius:28px; background:rgba(255,255,255,.14); box-shadow:inset 0 0 0 1px var(--ux-line2); transition:background .18s; }
.ux-sw::after{ content:''; position:absolute; left:3px; top:3px; width:22px; height:22px; border-radius:50%; background:#fff; box-shadow:0 2px 6px rgba(0,0,0,.35); transition:transform .2s cubic-bezier(.3,1.4,.5,1); }
.ux-sw.on{ background:linear-gradient(90deg,var(--ux-acc),var(--ux-acc2)); } .ux-sw.on::after{ transform:translateX(22px); }
.ux-range{ -webkit-appearance:none; appearance:none; width:min(220px,30vw); height:6px; border-radius:6px; background:linear-gradient(90deg,var(--ux-acc) var(--v,70%),rgba(255,255,255,.14) var(--v,70%)); outline:none; }
.ux-range::-webkit-slider-thumb{ -webkit-appearance:none; width:20px; height:20px; border-radius:50%; background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.4); cursor:pointer; }
.ux-range::-moz-range-thumb{ width:20px; height:20px; border:0; border-radius:50%; background:#fff; }
.ux-seg{ display:flex; padding:3px; gap:2px; border-radius:12px; background:rgba(0,0,0,.25); box-shadow:inset 0 0 0 1px var(--ux-line); }
.ux-seg button{ height:32px; padding:0 11px; border-radius:9px; font-size:13px; font-weight:600; color:var(--ux-dim); transition:background .15s,color .15s; }
.ux-seg button:hover{ color:var(--ux-text); }
.ux-seg button.on{ color:#2b1300; background:linear-gradient(180deg,#ffd77a,var(--ux-acc2)); box-shadow:0 4px 12px rgba(255,140,50,.3); }
.ux-row.col{ flex-direction:column; align-items:stretch; gap:8px; }
.ux-how{ display:grid; grid-template-columns:repeat(auto-fill,minmax(230px,1fr)); gap:8px; animation:uxIn .3s ease both; }
.ux-how .card{ display:flex; gap:11px; align-items:flex-start; padding:10px 12px; border-radius:14px; background:rgba(255,255,255,.05); box-shadow:inset 0 0 0 1px var(--ux-line); }
.ux-how .card.wide{ grid-column:1/-1; }
.ux-how .ic{ flex:0 0 40px; height:40px; border-radius:11px; display:grid; place-items:center; background:rgba(0,0,0,.28); box-shadow:inset 0 0 0 1px var(--ux-line); }
.ux-how .ic svg{ width:28px; height:28px; }
.ux-how .card b{ display:block; font-size:15px; font-weight:600; margin-bottom:2px; }
.ux-how .card p{ margin:0; font-size:12.5px; line-height:1.38; color:var(--ux-dim); }
.ux-how kbd{ display:inline-block; min-width:20px; padding:1px 6px; margin:1px; border-radius:6px; font:600 11px/1.4 var(--ux-f); text-align:center; color:var(--ux-ink); background:linear-gradient(180deg,#fff,#dfe4ee); box-shadow:inset 0 -2px 0 rgba(0,0,0,.2); }
/* pause */
.ux-side{ position:absolute; left:var(--ux-pad); top:max(10px,env(safe-area-inset-top)); bottom:max(10px,env(safe-area-inset-bottom)); width:min(330px,44vw); padding:16px 14px; display:flex; flex-direction:column; gap:10px; animation:uxSide .34s cubic-bezier(.2,.9,.25,1) both!important; }
@keyframes uxSide{ from{ opacity:0; transform:translateX(-24px); } to{ opacity:1; transform:none; } }
.ux-side h2{ margin:0; font-size:22px; font-weight:600; line-height:1.1; }
.ux-side p{ margin:0; font-size:12.5px; color:var(--ux-dim); }
.ux-mini{ display:flex; gap:6px; flex-wrap:wrap; }
.ux-mini .ux-chip{ height:30px; padding:0 10px; font-size:13px; }
.ux-mini .ux-chip svg{ width:16px; height:16px; }
.ux-side .ux-list{ margin-top:auto; gap:2px; }
.ux-side .ux-item{ min-height:38px; padding:4px 12px 4px 6px; } .ux-side .ux-item i{ width:30px; height:30px; } .ux-side .ux-item b{ font-size:16px; } .ux-side .ux-item.pri b{ font-size:18px; }
.ux-side{ gap:8px!important; padding:14px 12px!important; }
/* results + game over */
.ux-center{ position:absolute; inset:0; display:grid; place-items:center; padding:max(8px,env(safe-area-inset-top)) var(--ux-pad) max(8px,env(safe-area-inset-bottom)); }
.ux-res{ width:min(720px,100%); max-height:100%; overflow-y:auto; padding:10px 16px 10px; display:flex; flex-direction:column; align-items:center; gap:6px; text-align:center; scrollbar-width:none; }
.ux-res::-webkit-scrollbar{ display:none; }
.ux-res h2{ margin:0; font-size:clamp(18px,4.6vh,30px); font-weight:600; line-height:1.05; }
.ux-bigstars{ display:flex; gap:10px; align-items:flex-end; }
.ux-bigstars svg{ width:clamp(28px,8vh,44px); height:clamp(28px,8vh,44px); filter:drop-shadow(0 6px 10px rgba(0,0,0,.35)); }
.ux-bigstars svg:nth-child(2){ width:clamp(36px,10vh,56px); height:clamp(36px,10vh,56px); }
.ux-bigstars .on{ animation:uxStar .5s cubic-bezier(.3,1.7,.5,1) both; } .ux-bigstars .on path{ fill:url(#uxGold); }
.ux-bigstars svg:nth-child(2).on{ animation-delay:.18s; } .ux-bigstars svg:nth-child(3).on{ animation-delay:.36s; }
@keyframes uxStar{ from{ opacity:0; transform:scale(.2) rotate(-40deg); } to{ opacity:1; transform:none; } }
.ux-tiles{ display:grid; grid-template-columns:repeat(4,1fr); gap:6px; width:100%; }
.ux-tile{ display:flex; align-items:center; gap:9px; padding:clamp(3px,1vh,7px) 9px; border-radius:11px; background:rgba(255,255,255,.05); box-shadow:inset 0 0 0 1px var(--ux-line); text-align:left; }
.ux-tile i{ flex:none; width:24px; height:24px; display:grid; place-items:center; }
.ux-tile i svg{ width:21px; height:21px; }
.ux-tile b{ display:block; font-size:15px; font-weight:600; line-height:1.1; }
.ux-tile small{ display:block; font-size:10.5px; white-space:nowrap; color:var(--ux-dim); }
.ux-score{ display:flex; align-items:baseline; gap:10px; }
.ux-score span{ font-size:12px; letter-spacing:.28em; color:var(--ux-dim); font-weight:600; }
.ux-score b{ font-size:24px; font-weight:700; color:var(--ux-acc); }
.ux-score em{ font-style:normal; font-size:11px; font-weight:600; letter-spacing:.12em; padding:3px 8px; border-radius:6px; background:var(--ux-good); color:#05301a; }
.ux-res .ux-btn{ height:36px; padding:0 14px; font-size:14px; }
.ux-foot{ display:flex; gap:14px; align-items:center; justify-content:center; flex-wrap:wrap; width:100%; }
.ux-acts{ display:flex; gap:8px; justify-content:center; flex-wrap:wrap; }
.ux-over h2{ font-size:clamp(30px,8vh,52px)!important; color:var(--ux-bad); text-shadow:0 4px 0 rgba(80,0,10,.5); }
/* ---------- HUD ---------- */
#hud .top{ padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left))!important; }
#hud .top > div{ gap:6px!important; }
#hud .hudbox{ font-family:var(--ux-f)!important; font-weight:600!important; font-size:18px!important; color:var(--ux-text)!important; letter-spacing:.01em; text-shadow:0 1px 2px rgba(0,0,0,.4)!important;
  background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,0) 50%),rgba(10,14,28,.6)!important; border:1px solid rgba(255,255,255,.12)!important; border-radius:13px!important;
  min-height:38px!important; padding:3px 12px 3px 4px!important; gap:6px!important; box-shadow:0 6px 16px rgba(0,0,0,.25)!important; }
#hud .hudbox .ico{ width:30px!important; height:30px!important; border-radius:9px!important; box-shadow:none!important; background:rgba(255,255,255,.08)!important; }
#hud .hudbox .ico svg{ width:21px!important; height:21px!important; }
#health{ padding:3px 10px!important; } .heart{ width:22px!important; height:20px!important; }
#timer{ font-size:16px!important; padding:3px 12px!important; font-variant-numeric:tabular-nums; } #timer::before{ width:16px!important; height:16px!important; }
#pauseBtn{ width:40px!important; height:40px!important; border-radius:12px!important; background-color:rgba(10,14,28,.6)!important; border:1px solid rgba(255,255,255,.12)!important; background-size:18px!important; }
#combo{ color:var(--ux-acc)!important; }
#hint,#toast,#badge{ font-family:var(--ux-f)!important; font-weight:600!important; letter-spacing:.02em!important; background:rgba(10,14,28,.78)!important; color:var(--ux-text)!important; border-radius:12px!important;
  box-shadow:0 8px 20px rgba(0,0,0,.3),inset 0 0 0 1px rgba(255,255,255,.12)!important; text-shadow:none!important; }
#badge{ color:var(--ux-acc)!important; }
#levelIntro b,#ltName{ font-family:var(--ux-logo)!important; }
#levelIntro span{ font-family:var(--ux-f)!important; font-weight:600!important; background:var(--ux-acc)!important; color:#2b1300!important; border-radius:8px!important; }
/* touch buttons */
.padbtn{ font-family:var(--ux-f)!important; font-weight:600!important; font-size:12px!important; letter-spacing:.08em!important; color:var(--ux-text)!important;
  background:radial-gradient(circle at 50% 30%,rgba(255,255,255,.16),rgba(255,255,255,.02) 65%),rgba(10,14,28,.5)!important; box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22),0 8px 20px rgba(0,0,0,.3)!important; }
#btnJump{ box-shadow:inset 0 0 0 2px rgba(255,193,69,.85),0 0 22px rgba(255,160,60,.25),0 8px 20px rgba(0,0,0,.3)!important; color:#ffd77a!important; }
.padbtn.on,.padbtn:active{ background:radial-gradient(circle at 50% 30%,rgba(255,215,122,.5),rgba(255,122,61,.25) 70%),rgba(10,14,28,.5)!important; }
#stick{ background:radial-gradient(circle,rgba(255,255,255,.05),rgba(255,255,255,.01) 70%),rgba(10,14,28,.35)!important; box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2)!important; border:0!important; }
#knob{ background:radial-gradient(circle at 40% 35%,#fff,#d8deea)!important; box-shadow:0 4px 12px rgba(0,0,0,.35)!important; border:0!important; }
/* fps meter */
#fpsMeter{ position:fixed; left:50%; top:max(6px,env(safe-area-inset-top)); transform:translateX(-50%); z-index:60; pointer-events:none; display:none; align-items:center; gap:7px;
  font:600 12px/1 var(--ux-f); color:var(--ux-text); padding:5px 10px 5px 8px; border-radius:10px; background:rgba(10,14,28,.66); box-shadow:inset 0 0 0 1px rgba(255,255,255,.12); backdrop-filter:blur(6px); font-variant-numeric:tabular-nums; }
#fpsMeter.on{ display:flex; } #fpsMeter i{ width:8px; height:8px; border-radius:50%; background:#6ff0a0; display:block; box-shadow:0 0 8px currentColor; }
#fpsMeter small{ opacity:.6; font-weight:500; text-transform:uppercase; letter-spacing:.06em; }
/* boot */
#boot{ background:radial-gradient(120% 100% at 50% 40%,#16203a,#060914)!important; }
#boot .logo h1{ font-family:var(--ux-logo)!important; background:linear-gradient(180deg,#fff6d8,#ffd06a 48%,#ff8a3d); -webkit-background-clip:text; background-clip:text; color:transparent!important; text-shadow:none!important; filter:drop-shadow(0 3px 0 #5a1d08); }
#boot .tagline{ font-family:var(--ux-f)!important; font-weight:500!important; color:var(--ux-dim)!important; letter-spacing:.06em; }
@media (max-height:420px){ .ux-item{ min-height:42px; } .ux-item b{ font-size:16.5px; } .ux-item.pri b{ font-size:19px; } .ux-top h2{ font-size:19px; } .ux-card{ min-height:108px; padding:10px; } .ux-card .code{ font-size:24px; } }
`;
const st=document.createElement('style'); st.id='lvxUX3'; st.textContent=css; document.head.appendChild(st);

/* ---------- icons ---------- */
/* ---------- inline icons (simple, flat, readable at 30 px) ---------- */
const I={
  stick:'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#ffffff22" stroke="#fff8" stroke-width="2"/><circle cx="19" cy="13" r="6" fill="#6fd6ff"/></svg>',
  keys:'<svg viewBox="0 0 32 32"><rect x="12" y="5" width="8" height="8" rx="2" fill="#fff"/><rect x="3" y="15" width="8" height="8" rx="2" fill="#fff"/><rect x="12" y="15" width="8" height="8" rx="2" fill="#fff"/><rect x="21" y="15" width="8" height="8" rx="2" fill="#fff"/></svg>',
  pad:'<svg viewBox="0 0 32 32"><path d="M8 11h16a6 6 0 0 1 6 6v2a5 5 0 0 1-9 3l-1-1h-8l-1 1a5 5 0 0 1-9-3v-2a6 6 0 0 1 6-6z" fill="#fff"/><circle cx="23" cy="16" r="2" fill="#ff6f5b"/><path d="M9 14v6M6 17h6" stroke="#2a0a24" stroke-width="2"/></svg>',
  jump:'<svg viewBox="0 0 32 32"><path d="M6 26h20" stroke="#fff8" stroke-width="2"/><path d="M8 24C10 8 22 8 24 24" fill="none" stroke="#ffc145" stroke-width="3" stroke-dasharray="3 3"/><circle cx="16" cy="10" r="4" fill="#fff"/></svg>',
  djump:'<svg viewBox="0 0 32 32"><path d="M4 27C6 16 12 15 14 20C16 8 26 6 28 27" fill="none" stroke="#ffc145" stroke-width="3" stroke-dasharray="3 3"/><circle cx="14" cy="18" r="3" fill="#fff"/><circle cx="21" cy="8" r="3" fill="#fff"/></svg>',
  spin:'<svg viewBox="0 0 32 32"><path d="M16 4a12 12 0 1 1-11 7" fill="none" stroke="#6fd6ff" stroke-width="3"/><path d="M2 8l4 4 4-5" fill="none" stroke="#6fd6ff" stroke-width="3"/><circle cx="16" cy="16" r="4" fill="#fff"/></svg>',
  slide:'<svg viewBox="0 0 32 32"><path d="M3 25h26" stroke="#fff8" stroke-width="2"/><ellipse cx="17" cy="21" rx="7" ry="3.5" fill="#fff"/><path d="M4 17h6M3 21h5" stroke="#ffc145" stroke-width="2"/></svg>',
  stomp:'<svg viewBox="0 0 32 32"><path d="M16 3v11M11 9l5 5 5-5" fill="none" stroke="#ffc145" stroke-width="3"/><ellipse cx="16" cy="24" rx="10" ry="5" fill="#7ad36a"/><circle cx="12" cy="23" r="1.6" fill="#2a0a24"/><circle cx="20" cy="23" r="1.6" fill="#2a0a24"/></svg>',
  shell:'<svg viewBox="0 0 32 32"><path d="M5 22a11 9 0 0 1 22 0z" fill="#8a9bb0"/><path d="M9 16l2-5M16 13V7M23 16l-2-5" stroke="#dfe6ee" stroke-width="2.5"/><path d="M4 22h24" stroke="#fff" stroke-width="2"/></svg>',
  foe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 19l14-14M15 5h4v4M9 19H5v-4"/><path d="M19 19L5 5"/></svg>',
  skull:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3a7 7 0 0 0-7 7c0 2.6 1.4 4.3 3 5.2V19h8v-3.8c1.6-.9 3-2.6 3-5.2a7 7 0 0 0-7-7z"/><circle cx="9.3" cy="10.5" r="1.4" fill="currentColor"/><circle cx="14.7" cy="10.5" r="1.4" fill="currentColor"/><path d="M10.5 19v-2M13.5 19v-2"/></svg>',
  crate:'<svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="3" fill="#c98a4a"/><path d="M5 5l22 22M27 5L5 27" stroke="#8a5428" stroke-width="3"/><rect x="5" y="5" width="22" height="22" rx="3" fill="none" stroke="#8a5428" stroke-width="2.5"/></svg>',
  metal:'<svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="3" fill="#9aa6b4"/><rect x="5" y="5" width="22" height="22" rx="3" fill="none" stroke="#5d6874" stroke-width="2.5"/><circle cx="9.5" cy="9.5" r="1.6" fill="#5d6874"/><circle cx="22.5" cy="9.5" r="1.6" fill="#5d6874"/><circle cx="9.5" cy="22.5" r="1.6" fill="#5d6874"/><circle cx="22.5" cy="22.5" r="1.6" fill="#5d6874"/></svg>',
  bounce:'<svg viewBox="0 0 32 32"><rect x="5" y="9" width="22" height="18" rx="3" fill="#5ab4ff"/><path d="M10 9V5M16 9V3M22 9V5" stroke="#fff" stroke-width="2.5"/><path d="M11 18l5-5 5 5" fill="none" stroke="#fff" stroke-width="3"/></svg>',
  mystery:'<svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="3" fill="#ffcf4a"/><text x="16" y="23" text-anchor="middle" font-size="17" font-weight="900" fill="#7a4a00" font-family="system-ui">?</text></svg>',
  cp:'<svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="3" fill="#2f8f7a"/><text x="16" y="22.5" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" font-family="system-ui">C</text></svg>',
  crumble:'<svg viewBox="0 0 32 32"><path d="M4 12h24v5H4z" fill="#c9a77a"/><path d="M12 12l2 5M20 12l-3 5" stroke="#6b4a2a" stroke-width="2"/><path d="M7 22l2 2M16 22v4M24 22l-2 3" stroke="#c9a77a" stroke-width="2.5"/></svg>',
  blink:'<svg viewBox="0 0 32 32"><rect x="4" y="12" width="24" height="8" rx="2" fill="none" stroke="#80e8ff" stroke-width="2.5" stroke-dasharray="4 3"/><path d="M8 7l2 3M16 5v4M24 7l-2 3" stroke="#80e8ff" stroke-width="2"/></svg>',
  spikes:'<svg viewBox="0 0 32 32"><path d="M3 26h26" stroke="#888" stroke-width="3"/><path d="M5 25l3-12 3 12M13 25l3-14 3 14M21 25l3-12 3 12" fill="#e8e8e8"/></svg>',
  fire:'<svg viewBox="0 0 32 32"><path d="M16 3c2 6 8 8 8 15a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 1 5 3 5-1-5 0-9 1-12z" fill="#ff7a3a"/><path d="M16 15c1 3 4 4 4 7a4 4 0 0 1-8 0c0-2 2-4 4-7z" fill="#ffd25a"/></svg>',
  crusher:'<svg viewBox="0 0 32 32"><rect x="7" y="3" width="18" height="12" rx="2" fill="#8d96a3"/><path d="M16 15v3M12 19l-2 3M20 19l2 3" stroke="#ffc145" stroke-width="2.5"/><path d="M4 28h24" stroke="#fff8" stroke-width="2"/></svg>',
  blade:'<svg viewBox="0 0 32 32"><path d="M16 2v16" stroke="#aaa" stroke-width="2"/><path d="M6 18a10 10 0 0 0 20 0z" fill="#d8dde3"/><path d="M3 14q3 6 0 10M29 14q-3 6 0 10" fill="none" stroke="#ffc145" stroke-width="2"/></svg>',
  belt:'<svg viewBox="0 0 32 32"><rect x="3" y="12" width="26" height="9" rx="4.5" fill="#444"/><path d="M9 14.5l3 2-3 2M16 14.5l3 2-3 2M23 14.5l3 2-3 2" fill="none" stroke="#ffcf4a" stroke-width="2"/></svg>',
  sink:'<svg viewBox="0 0 32 32"><ellipse cx="16" cy="20" rx="13" ry="6" fill="#b48a52"/><ellipse cx="16" cy="20" rx="7" ry="3" fill="#7a5a30"/><path d="M16 6v8M12 10l4 4 4-4" fill="none" stroke="#fff" stroke-width="2.5"/></svg>',
  lift:'<svg viewBox="0 0 32 32"><path d="M8 26V8M24 26V8" stroke="#fff6" stroke-width="2"/><rect x="5" y="15" width="22" height="5" rx="2" fill="#ffc145"/><path d="M16 4l-3 4h6zM16 30l-3-4h6z" fill="#fff"/></svg>',
  gust:'<svg viewBox="0 0 32 32"><path d="M4 11h15a4 4 0 1 0-4-4M4 17h21a4 4 0 1 1-4 4M4 23h10" fill="none" stroke="#c4e8ff" stroke-width="2.5" stroke-linecap="round"/></svg>',
  dark:'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#140a1e"/><circle cx="16" cy="16" r="6" fill="#ffd25a"/><circle cx="16" cy="16" r="10" fill="none" stroke="#ffd25a55" stroke-width="3"/></svg>',
  heart:'<svg viewBox="0 0 32 32"><path d="M16 27S4 19 4 11a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 8-12 16-12 16z" fill="#ff4b5c"/></svg>',
  flag:'<svg viewBox="0 0 32 32"><path d="M8 29V4" stroke="#fff" stroke-width="2.5"/><path d="M9 5h16l-4 5 4 5H9z" fill="#ffc145"/></svg>',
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
    card('dark','Dark levels','Your lantern lights the way. Glowing crystals and edge strips mark the ledges in the dark.'),
  ]],
  ['Goals',[
    card('flag','Reach the goal','Every level ends at the gate. Find your way there — there is often a harder high road and an easier low road.'),
    card('star','Stars','Up to three stars per level: the more goodies you collect and crates you smash, the more stars you earn.'),
    card('crate','Bonus stashes','Wide platforms often hide a stash of crates at the far edge, and bounce crates lead to treats up high.'),
  ]],
];

/* ---------- UX3 icons ---------- */
const U={
  play:'<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>',
  grid:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2.2"/><rect x="13" y="3" width="8" height="8" rx="2.2"/><rect x="3" y="13" width="8" height="8" rx="2.2"/><rect x="13" y="13" width="8" height="8" rx="2.2"/></svg>',
  help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.2 1-1.2 1.9v.4"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 2.8l1.6 2.3 2.7-.7.6 2.7 2.6 1-.9 2.6 1.9 2-1.9 2 .9 2.6-2.6 1-.6 2.7-2.7-.7L12 21.2l-1.6-2.3-2.7.7-.6-2.7-2.6-1 .9-2.6-1.9-2 1.9-2-.9-2.6 2.6-1 .6-2.7 2.7.7z"/><circle cx="12" cy="12" r="3.3"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
  redo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4.5v4h4"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="M3.5 11L12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/></svg>',
  next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>',
  combo:'<svg viewBox="0 0 24 24"><path d="M13 2L5 13.5h5.5L9.5 22 19 9.8h-5.6z" fill="#ffc145"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
  sound:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  screen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20h6M12 16.5V20"/></svg>',
  hand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="2.5" y="7" width="19" height="10" rx="5"/><circle cx="8" cy="12" r="2"/><path d="M15.5 11h3M17 9.5v3"/></svg>',
  data:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/></svg>',
  dmg:'<svg viewBox="0 0 32 32"><path d="M16 27S4 19 4 11a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 8-12 16-12 16z" fill="#ff5d6c"/></svg>',
  gold:'<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#ffc145"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#fff5c8" stroke-width="2"/><path d="M16 9.5l2 4.2 4.6.5-3.4 3.1 1 4.5-4.2-2.4-4.2 2.4 1-4.5-3.4-3.1 4.6-.5z" fill="#fff5c8"/></svg>',
  tabC:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="2.5" y="7" width="19" height="10" rx="5"/><circle cx="8" cy="12" r="2"/><path d="M15.5 11h3"/></svg>',
  tabM:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 19c2-9 8-13 16-14"/><circle cx="7" cy="9" r="2.5"/></svg>',
  tabX:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 4l16 16M20 4L4 20"/></svg>',
  tabH:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5" stroke-linecap="round"/></svg>',
  tabG:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M6 21V3.5"/><path d="M6.5 4h12l-3 4 3 4h-12"/></svg>',
};
const SP='M16 3l4 8.5 9 1-6.8 6.2 1.9 9L16 23l-8.1 4.7 1.9-9L3 12.5l9-1z';
const STAR=on=>`<svg class="ux-st${on?' on':''}" viewBox="0 0 32 32"><path d="${SP}"/></svg>`;
const stars3=n=>`<div class="ux-stars3">${[0,1,2].map(i=>STAR(i<(n||0))).join('')}</div>`;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const best=i=>(save.best||{})['L'+i];
const route=()=>{ try{ return window.RR_route?RR_route():LEVELS.map((_,i)=>i); }catch(_){ return LEVELS.map((_,i)=>i); } };
const split=n=>{ const m=/^(\S+)\s+(.*)$/.exec(n||''); return m&&/^\d/.test(m[1])?[m[1],m[2]]:['',n||'']; };
const fmt=t=>{ try{ return fmtTime(t); }catch(_){ return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'); } };
const nextIdx=()=>{ const R=route(); const n=R.find(i=>!best(i)); return n==null?R[0]:n; };
const totals=()=>{ try{ return campaignTotals(); }catch(_){ return {stars:0,maxStars:LEVELS.length*3,pct:0}; } };
const blur=()=>{ try{ document.activeElement&&document.activeElement.blur&&document.activeElement.blur(); }catch(_){} };
const start=i=>{ try{ Audio2.init(); }catch(_){} blur(); Game.start(i); };
const isBoss=L=>!!(L&&(L.arena||L.kind==='arena'));
const apple=()=>`<svg viewBox="0 0 32 32"><path d="M16 10c-3-3-11-2-11 7 0 7 5 12 8 12 2 0 2-1 3-1s1 1 3 1c3 0 8-5 8-12 0-9-8-10-11-7z" fill="#e8302a"/><path d="M9.5 14.5c-1 2-1 4 0 6" stroke="#ff9a8a" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M16 10c0-3 1-5 3-6" stroke="#6b3a14" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M17 7c2-3 6-3 8-2-2 3-5 3-8 2z" fill="#5ab43a"/></svg>`;
const worlds=()=>{ const W=[]; route().forEach(i=>{ const L=LEVELS[i]; const w=L.world||'World'; let g=W.find(x=>x.name===w); if(!g){ g={name:w,theme:L.theme||'jungle',ids:[]}; W.push(g); } g.ids.push(i); }); return W; };
const thumb=t=>`assets/ui/world_${t}.jpg?v=${window.ASSET_VER||''}`;
{ const d=document.createElement('div'); d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML='<svg><defs><linearGradient id="uxGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#ffc145"/><stop offset="1" stop-color="#ff7a3d"/></linearGradient></defs></svg>'; document.body.appendChild(d); }

/* ---------- screen layers ---------- */
function layer(id){ const sc=$(id); if(!sc) return null; sc.classList.remove('scanlines','vignette'); sc.classList.add('ux-on');
  let u=sc.querySelector(':scope > .ux'); if(!u){ u=document.createElement('div'); u.className='ux ux-'+id; sc.appendChild(u); }
  u.classList.remove('ux-in'); void u.offsetWidth; u.classList.add('ux-in'); return u; }
const item=(act,ic,t,sub,pri)=>`<button class="ux-item${pri?' pri':''}" data-act="${act}"><i>${ic}</i><span><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span></button>`;
const on=(u,map)=>u.querySelectorAll('[data-act]').forEach(b=>{ const f=map[b.dataset.act]; if(f) b.onclick=e=>{ e.stopPropagation(); f(b); }; });
const focus1=u=>{ const b=u.querySelector('.pri,[data-act]'); if(b) try{ b.focus({preventScroll:true}); }catch(_){} };

/* main menu */
function rMenu(){ const u=layer('menu'); if(!u) return; const t=totals(), n=nextIdx(), L=LEVELS[n], any=Object.keys(save.best||{}).length>0;
  const sub=(document.querySelector('#menu .logo .sub')||{}).textContent||'';
  u.innerHTML=`<div class="ux-scrim"></div><div class="ux-left"><div class="ux-logo"><div class="w">RUMBLE</div><div class="w w2">RUN</div>${sub?`<div class="s">${esc(sub)}</div>`:''}</div>
    <nav class="ux-list">${item('play',U.play,any?'Continue':'Start Adventure',L?L.name:'',true)}${item('levels',U.grid,'Levels',worlds().length+' worlds · '+LEVELS.length+' stages')}${item('how',U.help,'How to Play')}${item('settings',U.gear,'Settings')}</nav></div>
    <div class="ux-corner"><div class="ux-prog ux-glass">${STAR(1)}<span>${t.stars} / ${t.maxStars}</span><div class="ux-bar"><i style="width:${t.pct||0}%"></i></div><span>${t.pct||0}%</span></div></div>`;
  on(u,{play:()=>start(n),levels:()=>Game.showScreen('levels'),how:()=>Game.showScreen('how'),settings:()=>Game.showScreen('settings')}); focus1(u); }

/* level select */
let selW=null;
function rLevels(){ const u=layer('levels'); if(!u) return; const W=worlds(), n=nextIdx(), t=totals();
  if(selW==null||!W[selW]) selW=Math.max(0,W.findIndex(w=>w.ids.includes(n)));
  u.innerHTML=`<div class="ux-dim"></div><div class="ux-page"><div class="ux-top"><button class="ux-btn ux-icon" data-act="back" aria-label="Back">${U.back}</button><h2>Select Level</h2>
      <div class="ux-chip">${STAR(1)}${t.stars} / ${t.maxStars}<span style="opacity:.5">·</span>${t.pct||0}%</div></div>
    <div class="ux-body"><aside class="ux-rail ux-glass">${W.map((w,k)=>{ const got=w.ids.reduce((a,i)=>a+((best(i)||{}).stars||0),0);
      return `<button class="ux-world${k===selW?' on':''}" data-w="${k}"><span class="th" style="background-image:url('${thumb(w.theme)}')"></span><span><b>${esc(w.name)}</b><small>${STAR(1)}${got} / ${w.ids.length*3}</small></span></button>`; }).join('')}</aside>
      <section class="ux-main" id="uxWorld"></section></div></div>`;
  const draw=()=>{ const w=W[selW], m=u.querySelector('#uxWorld'); const got=w.ids.reduce((a,i)=>a+((best(i)||{}).stars||0),0); const wn=(split(LEVELS[w.ids[0]].name)[0]||'').split('-')[0];
    m.innerHTML=`<div class="ux-banner" style="background-image:url('${thumb(w.theme)}')"><div class="t"><div class="ux-kicker">${/^\d$/.test(wn)?'World '+wn:'Finale'}</div><b>${esc(w.name)}</b></div><div class="ux-chip">${STAR(1)}${got} / ${w.ids.length*3}</div></div>
      <div class="ux-cards">${w.ids.map(i=>{ const L=LEVELS[i], b=best(i), [c,nm]=split(L.name), boss=isBoss(L);
        return `<button class="ux-card${boss?' boss':''}" data-i="${i}"><div class="code">${esc(c||'★')}</div><div class="nm">${esc(nm)}</div><div class="sb">${esc(L.sub||'')}</div>
          <div class="ft">${stars3(b&&b.stars)}<span class="tm">${b&&b.time?fmt(b.time):''}</span></div>${!b&&i===n?'<span class="new">NEXT</span>':''}</button>`; }).join('')}</div>`;
    m.querySelectorAll('.ux-card').forEach(b=>b.onclick=()=>start(+b.dataset.i)); };
  u.querySelectorAll('.ux-world').forEach(b=>b.onclick=()=>{ selW=+b.dataset.w; u.querySelectorAll('.ux-world').forEach(x=>x.classList.toggle('on',x===b)); draw(); });
  on(u,{back:()=>Game.showScreen('menu')}); draw(); const c=u.querySelector('.ux-card .new')||u.querySelector('.ux-card'); c&&c.closest('button').focus({preventScroll:true});
  const r=u.querySelector('.ux-world.on'); r&&r.scrollIntoView({block:'nearest'}); }

/* settings */
let setTab=0;
function rSettings(){ const u=layer('settings'); if(!u) return; const T=[['Audio',U.sound],['Graphics',U.screen],['Controls',U.hand],['Data',U.data]];
  u.innerHTML=`<div class="ux-dim"></div><div class="ux-page"><div class="ux-top"><button class="ux-btn ux-icon" data-act="back" aria-label="Back">${U.back}</button><h2>Settings</h2></div>
    <div class="ux-body"><aside class="ux-rail ux-glass">${T.map((t,k)=>`<button class="ux-tab${k===setTab?' on':''}" data-t="${k}">${t[1]}${t[0]}</button>`).join('')}</aside>
    <section class="ux-pane ux-glass" id="uxSet"></section></div></div>`;
  const row=(b,s,ctl)=>`<div class="ux-row"><div class="lb"><b>${b}</b>${s?`<small>${s}</small>`:''}</div>${ctl}</div>`;
  const sw=(id)=>`<button class="ux-sw${$(id)&&$(id).classList.contains('on')?' on':''}" data-sw="${id}" aria-label="toggle"></button>`;
  const QH={auto:'Picks Medium on phones and High on computers.',low:'Fastest. Fewer props, no shadows.',med:'Balanced. Soft glow, lighter scenery.',high:'Shadows, full scenery and detail shaders.',ultra:'Everything on, sharper and denser.'};
  const draw=()=>{ const p=u.querySelector('#uxSet'), q=$('quality'), qv=q?q.value:'auto', vol=$('volMaster'), v=vol?+vol.value:70;
    p.innerHTML=[
      ()=>row('Master volume','',`<input type="range" class="ux-range" id="uxVol" min="0" max="100" value="${v}" style="--v:${v}%">`)+row('Music','Theme songs for each world',sw('tgMusic'))+row('Sound effects','Jumps, crates, hazards',sw('tgSfx')),
      ()=>`<div class="ux-row col"><div class="lb"><b>Graphics quality</b><small id="uxQH">${QH[qv]||''}</small></div><div class="ux-seg">${['auto','low','med','high','ultra'].map(k=>`<button data-q="${k}" class="${k===qv?'on':''}">${({auto:'Auto',low:'Low',med:'Medium',high:'High',ultra:'Ultra'})[k]}</button>`).join('')}</div></div>`
        +row('FPS counter','Frames per second at the top of the screen',`<button class="ux-sw${S.fps?' on':''}" data-fps aria-label="toggle"></button>`),
      ()=>row('Touch controls','On-screen stick and buttons (on by default on phones)',sw('tgTouch'))+row('Camera shake','Shake on big landings and nearby slams',sw('tgShake')),
      ()=>row('Reset progress','Clears best times, scores and stars. Can\'t be undone.',`<button class="ux-btn" data-reset>${U.trash}Reset</button>`),
    ][setTab]();
    p.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{ const o=$(b.dataset.sw); if(o){ o.click(); b.classList.toggle('on',o.classList.contains('on')); } });
    const fb=p.querySelector('[data-fps]'); if(fb) fb.onclick=()=>{ S.fps=!S.fps; fb.classList.toggle('on',!!S.fps); try{ persist(); }catch(_){} meter(); };
    const r=p.querySelector('#uxVol'); if(r) r.oninput=()=>{ r.style.setProperty('--v',r.value+'%'); if(vol){ vol.value=r.value; vol.dispatchEvent(new Event('input')); } };
    p.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{ if(!q) return; q.value=b.dataset.q; q.dispatchEvent(new Event('change')); p.querySelectorAll('[data-q]').forEach(x=>x.classList.toggle('on',x===b)); const h=p.querySelector('#uxQH'); if(h) h.textContent=QH[q.value]||''; });
    const rs=p.querySelector('[data-reset]'); if(rs) rs.onclick=()=>{ const o=$('resetProg'); o&&o.click(); }; };
  u.querySelectorAll('.ux-tab').forEach(b=>b.onclick=()=>{ setTab=+b.dataset.t; u.querySelectorAll('.ux-tab').forEach(x=>x.classList.toggle('on',x===b)); draw(); });
  on(u,{back:()=>{ const o=$('settingsBack'); if(o) o.click(); else Game.showScreen('menu'); }}); draw(); const f=u.querySelector('.ux-tab.on'); f&&f.focus({preventScroll:true}); }

/* how to play */
let howTab=0;
function rHow(){ const u=layer('how'); if(!u) return; const TI=[U.tabC,U.tabM,U.tabX,U.tabH,U.tabG];
  u.innerHTML=`<div class="ux-dim"></div><div class="ux-page"><div class="ux-top"><button class="ux-btn ux-icon" data-act="back" aria-label="Back">${U.back}</button><h2>How to Play</h2></div>
    <div class="ux-body"><aside class="ux-rail ux-glass">${PAGES.map((p,k)=>`<button class="ux-tab${k===howTab?' on':''}" data-t="${k}">${TI[k]||''}${p[0]}</button>`).join('')}</aside>
    <section class="ux-pane ux-glass" style="padding:10px"><div class="ux-how" id="uxHow"></div></section></div></div>`;
  const draw=()=>{ const h=u.querySelector('#uxHow'); h.innerHTML=PAGES[howTab][1].join(''); h.style.animation='none'; void h.offsetWidth; h.style.animation=''; h.parentNode.scrollTop=0; };
  u.querySelectorAll('.ux-tab').forEach(b=>b.onclick=()=>{ howTab=+b.dataset.t; u.querySelectorAll('.ux-tab').forEach(x=>x.classList.toggle('on',x===b)); draw(); });
  on(u,{back:()=>Game.showScreen(Game.state==='pause'?'pause':'menu')}); draw(); const f=u.querySelector('.ux-tab.on'); f&&f.focus({preventScroll:true}); }

/* pause */
function rPause(){ const u=layer('pause'); if(!u) return; const L=LEVELS[Game.levelIdx]||{};
  u.innerHTML=`<div class="ux-dim"></div><div class="ux-side ux-glass"><div class="ux-kicker">Paused</div><h2>${esc(L.name)}</h2>${L.sub?`<p>${esc(L.sub)}</p>`:''}
    <div class="ux-mini"><span class="ux-chip">${U.clock}${fmt(Game.time||0)}</span><span class="ux-chip">${apple()}${Game.lumens||0} / ${Game.totalLumens||0}</span><span class="ux-chip">${I.crate}${Game.crates||0}</span><span class="ux-chip">${U.dmg}${Game.lives||0}</span></div>
    <nav class="ux-list">${item('resume',U.play,'Resume','',true)}${item('restart',U.redo,'Restart level')}${item('how',U.help,'How to Play')}${item('settings',U.gear,'Settings')}${item('quit',U.home,'Quit to menu')}</nav></div>`;
  const c=id=>()=>{ const o=$(id); o&&o.click(); };
  on(u,{resume:c('resumeBtn'),restart:c('restartBtn'),settings:c('pauseSettings'),quit:c('quitBtn'),how:()=>Game.showScreen('how')}); focus1(u); }

/* results */
function rComplete(){ const u=layer('complete'); if(!u) return; const cp=$('completePanel'), big=cp&&cp.querySelector('.big'), bt=big?big.textContent:'';
  const n=(bt.match(/★/g)||[]).length, fin=/VICTORY/.test(bt), L=LEVELS[Game.levelIdx]||{}, K={};
  cp&&cp.querySelectorAll('.scoreLine').forEach(r=>{ const k=r.querySelector('span'), v=r.querySelector('b'); if(k&&v) K[k.textContent.trim()]=v.textContent.trim(); });
  const tile=(ic,v,cap)=>v==null?'':`<div class="ux-tile"><i>${ic}</i><span><b>${esc(v)}</b><small>${cap}</small></span></div>`;
  const nb=$('nextBtn'), hasNext=nb&&nb.style.display!=='none';
  u.innerHTML=`<div class="ux-dim"></div><div class="ux-center"><div class="ux-res ux-glass"><div class="ux-kicker">${fin?'Campaign complete':'Level complete'}</div><h2>${esc(L.name)}</h2>
    <div class="ux-bigstars">${[0,1,2].map(i=>STAR(i<n)).join('')}</div>
    <div class="ux-tiles">${tile(`<span style="color:#fff">${U.clock}</span>`,K['Time'],'Time')}${tile(apple(),K['Lumens'],'Collected')}${tile(I.crate,K['Crates Smashed'],'Crates')}${tile(U.combo,K['Max Combo'],'Combo')}${tile(U.dmg,K['Damage Taken'],'Hits taken')}${tile(I.foe,K['Enemies Defeated'],'Enemies')}${tile(I.skull,K['Deaths'],'Deaths')}${tile(U.gold,K['Golden Apple'],'Golden')}</div>
    <div class="ux-foot"><div class="ux-score"><span>SCORE</span><b>${esc(K['SCORE']||'0')}</b>${K['Record']?'<em>NEW BEST</em>':''}</div>
    <div class="ux-acts">${hasNext?`<button class="ux-btn pri" data-act="next">${esc((nb.textContent||'Next').replace(/[▶›>]/g,'').trim()||'Next')}${U.next}</button>`:''}<button class="ux-btn" data-act="replay">${U.redo}Replay</button><button class="ux-btn" data-act="menu">${U.home}Menu</button></div></div></div></div>`;
  const c=id=>()=>{ const o=$(id); blur(); o&&o.click(); };
  on(u,{next:c('nextBtn'),replay:c('replayBtn'),menu:c('completeMenu')}); focus1(u); }

/* game over */
function rOver(){ const u=layer('gameover'); if(!u) return; const h=(document.querySelector('#gameover .logo h1')||{}).textContent||'WIPED OUT', p=(document.querySelector('#gameover .tagline')||{}).textContent||'';
  u.innerHTML=`<div class="ux-dim"></div><div class="ux-center ux-over"><div class="ux-res ux-glass" style="width:min(440px,100%)"><div class="ux-kicker" style="color:var(--ux-bad)">Out of lives</div><h2>${esc(h)}</h2>${p?`<p style="margin:0;color:var(--ux-dim);font-size:13px">${esc(p)}</p>`:''}
    <div class="ux-acts" style="margin-top:6px"><button class="ux-btn pri" data-act="retry">${U.redo}Try again</button><button class="ux-btn" data-act="menu">${U.home}Quit to menu</button></div></div></div>`;
  const c=id=>()=>{ const o=$(id); blur(); o&&o.click(); };
  on(u,{retry:c('goRetry'),menu:c('goMenu')}); focus1(u); }

const R={menu:rMenu,levels:rLevels,settings:rSettings,how:rHow,pause:rPause,complete:rComplete,gameover:rOver};
function render(id){ const f=R[id]; if(f) try{ f(); }catch(e){ console.warn('[UX3]',id,e); } }

/* keyboard / gamepad-style navigation inside menus */
addEventListener('keydown',e=>{ const sc=[...document.querySelectorAll('.screen.ux-on:not(.hidden)')].pop(); if(!sc) return;
  const id=sc.id, k=e.key;
  if(k==='Escape'&&(id==='levels'||id==='settings'||id==='how')){ const b=sc.querySelector('[data-act="back"]'); b&&b.click(); e.stopPropagation(); return; }
  if(!/^Arrow/.test(k)) return;
  const all=[...sc.querySelectorAll('.ux button')].filter(b=>b.offsetParent); if(!all.length) return;
  let i=all.indexOf(document.activeElement); const d=(k==='ArrowDown'||k==='ArrowRight')?1:-1;
  i=i<0?0:(i+d+all.length)%all.length; all[i].focus(); all[i].scrollIntoView({block:'nearest'}); e.preventDefault(); },true);

/* ---------- FPS meter ---------- */
let fm=null, fN=0, fT=0;
function meter(){ if(!fm){ fm=document.createElement('div'); fm.id='fpsMeter'; fm.innerHTML='<i></i><span>-- FPS</span><small></small>'; document.body.appendChild(fm); } fm.classList.toggle('on',!!S.fps); }
function tick(now){ requestAnimationFrame(tick); if(!S.fps||!fm) return; fN++; if(!fT) fT=now; if(now-fT>=500){ const f=fN*1000/(now-fT); fN=0; fT=now;
    fm.children[1].textContent=Math.round(f)+' FPS'; fm.children[2].textContent=({low:'Low',med:'Medium',high:'High',ultra:'Ultra'})[(window.GFX&&GFX.tier)||'high']||'';
    fm.children[0].style.background=f>=50?'#6ff0a0':f>=30?'#ffc145':'#ff5d6c'; fm.children[0].style.color=fm.children[0].style.background; } }

function still(){ document.body.classList.toggle('ux-still',Game.state==='menu'); }
function init(){
  document.documentElement.style.setProperty('--ux-bgimg',`url('assets/ui/menu_bg.jpg?v=${window.ASSET_VER||''}')`);
  if(window.RR44) RR44.menuWorld=true;   /* never build level 1 behind the menu */
  { let wrapped=false; const wrap=()=>{ if(wrapped) return; let r=null; try{ r=renderer; }catch(_){} if(!r||!r.render) return setTimeout(wrap,200); wrapped=true; const R=r.render.bind(r); r.render=function(sc,c){ if(Game.state==='menu') return; return R(sc,c); }; }; wrap(); }
  { const q=$('quality'); if(q){ const N={auto:'Auto',low:'Low',med:'Medium',high:'High',ultra:'Ultra'}; [...q.options].forEach(o=>{ if(N[o.value]) o.textContent=N[o.value]; }); } }
  const _ss=Game.showScreen.bind(Game); Game.showScreen=function(id){ const r=_ss(id); still(); render(id); if(id==null) blur(); return r; };
  still(); ['menu','levels','settings','how','pause','complete','gameover'].forEach(id=>{ const s=$(id); if(s&&!s.classList.contains('hidden')) render(id); });
  try{ meter(); }catch(_){} requestAnimationFrame(tick); }
if(document.readyState==='loading') addEventListener('DOMContentLoaded',init); else init();
})();
