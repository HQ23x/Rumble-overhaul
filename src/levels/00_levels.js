// Level registry helper: LVX.level(key, {name, sub, theme, sky, fog...}, def) patches the LEVELS entry and registers the builder.
(function(){ const LV=window.LVX;
LV.level=function(key,meta,def){ LV.def(key,def); const i=LEVELS.findIndex(l=>l.name.slice(0,3)===key); if(i<0) return; const L=LEVELS[i];
  Object.assign(L,meta||{}); L.lvx=true; delete L.graybox; L.theme=def.theme||L.theme; };
})();
