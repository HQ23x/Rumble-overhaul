// Dev server for this repo (not part of the game).
//   node tools/dev/serve.mjs [port=8090]   ->  http://localhost:8090/
// Serves the repo root as static files, plus POST /__save?path=<repo-relative path> which writes the request body
// (used by LVX.saveManifest() for Blender layout exports and by tools/dev/suite_runner.html for bot/perf results).
// /__save only writes inside tools/blender/data/ and tools/dev/out/.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const port = +(process.argv[2] || 8090);
const types = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.json':'application/json', '.png':'image/png', '.jpg':'image/jpeg',
  '.glb':'model/gltf-binary', '.webmanifest':'application/manifest+json', '.svg':'image/svg+xml', '.css':'text/css', '.wav':'audio/wav', '.mp3':'audio/mpeg' };
const writable = ['tools/blender/data', 'tools/dev/out'].map(p => path.join(root, p) + path.sep);
http.createServer((req, res) => {
  if (req.method === 'POST' && req.url.startsWith('/__save?')) {
    const rel = new URL(req.url, 'http://x').searchParams.get('path') || '';
    const f = path.resolve(path.join(root, rel));
    if (!writable.some(w => f.startsWith(w))) { res.writeHead(403); return res.end('not writable'); }
    const body = []; req.on('data', c => body.push(c));
    req.on('end', () => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.concat(body)); res.writeHead(200); res.end('ok'); });
    return;
  }
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.resolve(path.join(root, p)); if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(data);
  });
}).listen(port, () => console.log(`Rumble Run overhaul: http://localhost:${port}/`));
