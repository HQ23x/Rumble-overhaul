# Rumble Run — Overhaul

A full overhaul of **Rumble Run**, a 3D platformer that runs in the browser (Three.js, one HTML file, phone and desktop).
Every campaign level is rebuilt by hand with the **LVX** level engine: real layouts with switchbacks, branches and
mechanics instead of straight corridor runs, plus new art from Blender, a new UI and graphics tiers from Low to Ultra.

## Play

- **Locally:** `node tools/dev/serve.mjs` then open <http://localhost:8090/>.
  A phone on the same Wi-Fi can open `http://<your-computer's-IP>:8090/` (turn it sideways).
- **Controls:** WASD / arrows to move, Space jump (press again in the air for a double jump), X or Shift spin, C or Ctrl slide, Esc pause.
  On phones: left stick plus Jump / Spin / Slide buttons. Gamepads work too.
- **Settings:** Graphics Auto / Low / Medium / High / Ultra, FPS counter, touch controls, music, sound, camera shake.

## What's in the overhaul

| Area | What changed |
|---|---|
| Levels | 23 campaign levels (worlds 1–8) rebuilt with LVX; 1-3 is a hand-built cliff climb (GB13). Boss arenas unchanged. |
| Mechanics | Crumbling, moving, lifting, retracting and blinking platforms, springs, fire, spikes, crushers, pendulum blades, conveyor belts, sinking pads, rollers, updrafts, geysers, orbiting platforms, droppers, buttons with timers, rope bridges. |
| Enemies | Walkers, armoured walkers, guards, shooters, bats, divers — rigged models, grounded on their platforms. |
| Art | Per-level Blender scenery (`assets/levels/lv_<key>.glb`), obstacle kit, composed set dressing per world, per-level mood lighting. |
| Feel | Edge guard (you can't walk off into a deadly drop), wider landing grace, big jump pads, local screen shake only. |
| UI | New home screen, level select, settings, How to Play, pause, results and game-over screens; restyled HUD and touch buttons. |
| Performance | Level art split into 64 m sections with frustum and fog culling, decimated kits, light tree models far away on phones. |

## Repo layout

```
index.html            the game (engine + upgrade modules + the built LVX block)
index_blender.html    the same game (kept in sync; every engine edit goes into both)
manifest.json, icons  PWA files (landscape, fullscreen)
src/                  LVX engine source  ->  built into both HTML files
  lvx_core.js           cursor DSL, platforms, routes, camera zones, art loading/splitting
  lvx_mech.js           crumble, mover, lift, retract, spring, fire, spikes, push, crusher, blade, bridge, enemies
  lvx_mech2.js          phase, buttons/timed, sink, roller, updraft, geyser, orbit, dropper, belt, slick ice, darkness, moods
  lvx_dress.js          set dressing (props on platforms + valley floor), culling, bonus stashes
  lvx_obstacles.js      Blender obstacle kit swapped onto the mechanics
  lvx_run.js            build hook, respawn, edge guard, bot (test driver), suite
  lvx_ui.js             UI v3: all menus, HUD restyle, FPS meter
  levels/*.js           one file per level / world
  gb13_orig.js          reference copy of the 1-3 block (not built; 1-3 lives in the HTML)
assets/               models (GLB), level art, textures, UI images, fx
tools/build_lvx.js    builds src/ into the <!-- LVX BEGIN/END --> block of both HTML files
tools/blender/        Blender scripts that make every GLB (level art, kits, rigs, fire, trees...)
  data/                 level layouts exported from the game (input for level_art.py)
tools/dev/            dev server, bot-suite runner, debug helpers (not shipped)
docs/                 ENGINE.md (how LVX works), PROGRESS.md (log of every pass), research.md (design bible)
```

## Working on it

1. Edit `src/*.js` or `src/levels/*.js` — never the LVX block inside the HTML.
2. `node tools/build_lvx.js` (writes the block into `index.html` and `index_blender.html`).
3. Reload. In the browser console: `LVX.test('2-1')` runs the bot through a level, `LVX.stat()` shows progress.
4. Changed anything under `assets/`? Bump `window.ASSET_VER` near the top of both HTML files (cache-busting).

Full guide: [docs/ENGINE.md](docs/ENGINE.md).

## Credits

Three.js (MIT). Nature kit pieces from Quaternius (CC0). Everything else made for this project.
