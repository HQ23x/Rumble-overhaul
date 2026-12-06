# LVX — how the overhaul levels are built

LVX is a small level engine layered on top of the original Rumble Run engine. A level is a script that walks a
**cursor** through the world and drops pieces as it goes. Every step also records a bot waypoint, a camera zone and an
art-manifest piece, so one level file gives you gameplay, an automated test route and the input for Blender art.

## World conventions

- Axes: x = east, y = up, z = south. Spawn is fixed at (0, 0, −2).
- Movement: max speed 9.8, jump 13.4, gravity 30 → single jump ≈ 3 m high, double jump +2.2 m, running jump clears ~8 m.
- The camera never turns (one yaw), so the touch stick never remaps: east–west paths are seen from the side, paths
  heading north are followed from behind.

## A level file

```js
LVX.level('2-1', {name:'2-1 Sentinel Steps', sub:'...', theme:'temple', sky:[...], fog:0xd98a55}, {
  hint:'...', mood:{light:1.1, tint:0xffd0a0},
  build(B){
    B.start(0,0,'N',{w:6}).plat(12).cp(-3)          // start, 12 m platform, checkpoint 3 m before its end
     .turn('E').plat(8).crumble(4).plat(6)         // turn east, a crumbling tile, more ground
     .fire(-3).spring(-2).plat(10,{dy:5})          // hazards / launchers sit on the current platform
     .walker(-8,-2).goal();
  }
});
```

- Cursor: `B.start / plat / turn / cp / goal / branch`. Distances are along the current direction; negative = from the end.
- Mechanics: `crumble, mover, lift, retract, spring, fire, spikes, push, crusher, blade, bridge, phase, button + timed,
  sink, roller, updraft, geyser, orbit, dropper, belt`. Enemies: `walker, guard, shooter, bat, diver`.
- Level defs may carry `mood:{top,hor,bot,sun,stars,fog,light,tint,amb,exp}` and `dark:true` (lantern levels).

## Rules learned the hard way

- Hazard waypoints go through `B.hzw`; launchers (spring/updraft/geyser) through `B.launchw`.
- Never make the player wait for a mover/lift/orbit while standing on a blinking, sinking or crumbling tile — put a 3 m solid step first.
- Springs/geysers ≤ 2.6 m from the next platform edge. Blades need ≥ 9.6 m of platform. Keep armoured walkers ≥ 2 m from spring landings.
- East→west switchbacks need a short north leg between them.
- `B.cp` trims walker patrols to stay 2.2 m clear of the checkpoint. No divers over checkpoint pads.
- Many hooks are long one-liners: use `/* */` comments inside them — a `//` silently disables the rest of the line.
- While an LVX level builds, the old corridor systems (RR45 `PLAN`, terrain, side clamps) are switched off.

## Player feel

- **Edge guard:** walking/running off a ledge into a deadly drop is undone (you slide along the edge). Jumps, conveyors,
  tiles that move or drop, and drops onto a platform ≤ 7.6 m below are allowed. Landing grace is .34 m past an edge.
- **Lane lock (side view):** on east–west paths (side camera) depth input is ignored and the player is pulled to the
  lane's centre line, so you only move forward/back and can't step off the near or far side. Paths heading north
  (camera behind) keep full left/right movement. Pads (turn points) and branch paths are `free`; `LV.laneLock=false`
  turns it off. Pickups/crates on side lanes are put on the centre line.
- **Jump pads:** up to 2.8 m across (`min(1.4, lane/2 − .15)` radius).
- **Screen shake:** only from hazards within 12 m (`LV.shakeAt`).

## Testing

- `node tools/dev/serve.mjs`, open the game, then in the console: `LVX.test('3-1')`, `LVX.suite(['1-1','2-1'])`, `LVX.res()`, `LVX.stat()`.
- The bot drives real key events through each level's waypoints and waits for hazard windows.
- Whole suite without a visible tab: open `tools/dev/suite_runner.html` in a normal browser window
  (Edge flags: `--disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows`).
  Results go to `tools/dev/out/suite_result.json` every 10 s. `?perf=1` measures fps / draw calls / triangles per level.
  Headless browsers run no animation frames — don't use them.
- Debug helpers: `eval(await (await fetch('tools/dev/dev_helpers.js')).text())` → `__inv()` (visible primitives),
  `__at(key,type,n)` (stand next to a piece), `__look(...)`, `__resume()`.
- Test at 844×390 (landscape phone).

## Art pipeline (Blender 5.x)

- Level art: in the game run `LVX.saveManifest()` (writes `tools/blender/data/lv_<key>.json` through the dev server), then
  `blender -b --factory-startup -P tools/blender/level_art.py -- <key>` → `assets/levels/lv_<key>.glb`
  (`sh tools/blender/build_all.sh` for every level).
- The game loads only `LV_Back, LV_Rocks, LV_Kit, LV_Glow, LV_Foam` from a level GLB (add new object names to `artApply` in lvx_core.js).
  Art is split into 64 m sections (`splitArt`) and culled by frustum and fog distance.
- Obstacles: `tools/blender/obstacle_kit.py` → `assets/models/props/lvx_obstacles.glb`; `lvx_obstacles.js` hides the code mesh and
  adds a kit clone as a child (or swaps only the geometry when the game animates the material).
- Kits too heavy? `tools/blender/decimate_kit.py in.glb out.glb [max_tris] [min_ratio]`.
- Baked rock textures are ~16 px/m: model details thinner than ~15 cm as geometry.
- After changing anything in `assets/`, bump `window.ASSET_VER`.

## Graphics tiers

`GFX.tier` = low / med / high / ultra (Auto picks Medium on phones, High elsewhere). Tiers scale pixel ratio, shadows
(High+ only), bloom, prop density (low 45 %, med 70 %), prop distance (40 / 50 / 62 / 75 m) and when far trees switch
to light models (phones only).

## UI (src/lvx_ui.js)

Wraps `Game.showScreen` and renders a `.ux` layer into each engine screen; the engine's own buttons stay and hold the
logic, the new buttons forward clicks to them. The home screen is a still picture (`assets/ui/menu_bg.jpg`); no 3D is
drawn while in the menus.
