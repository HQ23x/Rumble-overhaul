// Inline src/lvx_*.js + src/levels/*.js into index.html and index_blender.html (one <script> between the LVX markers).
const fs=require('fs'), path=require('path'); const R=path.join(__dirname,'..');
const parts=['lvx_core.js','lvx_mech.js','lvx_mech2.js','lvx_mech3.js','lvx_dress.js','lvx_obstacles.js','lvx_run.js','lvx_ui.js'].map(f=>path.join(R,'src',f)).filter(f=>fs.existsSync(f));
const lv=fs.readdirSync(path.join(R,'src','levels')).filter(f=>f.endsWith('.js')).sort().map(f=>path.join(R,'src','levels',f));
const code=[...parts,...lv].map(f=>'/* ---- '+path.basename(f)+' ---- */\n'+fs.readFileSync(f,'utf8')).join('\n');
for(const h of ['index.html','index_blender.html']){ const f=path.join(R,h); let s=fs.readFileSync(f,'utf8'); const nl=s.includes('\r\n')?'\r\n':'\n';
  const block='<!-- LVX BEGIN -->'+nl+'<script>'+nl+code.replace(/\r?\n/g,nl)+nl+'</script>'+nl+'<!-- LVX END -->';
  const a=s.indexOf('<!-- LVX BEGIN -->'), b=s.indexOf('<!-- LVX END -->');
  if(a>=0&&b>a) s=s.slice(0,a)+block+s.slice(b+'<!-- LVX END -->'.length); else { const e=s.lastIndexOf('</body>'); s=s.slice(0,e)+block+nl+s.slice(e); }
  fs.writeFileSync(f,s); console.log('built',h,code.length); }
