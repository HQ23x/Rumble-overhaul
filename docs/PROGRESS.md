# Rumble Run — full overhaul: progress log

This repo is the overhaul of Rumble Run: a copy of the original game (at its PR 27) rebuilt level by level with the LVX engine.
The real game (`repo/`) is untouched. Design bible: `overhaul_design/research.md`.

## How it works (LVX engine)

- Source: `overhaul/src/` — `lvx_core.js` (builder/cursor, colliders, art loading), `lvx_mech.js` (crumble, mover, lift, retract,
  spring, fire, spikes, push, crusher, blade, guard, walker, shooter, bat, bridge), `lvx_mech2.js` (phase, button + timed bridges,
  sink pads, rollers, updrafts, geysers, orbits, droppers, divers, darkness, ice, belts), `lvx_dress.js` (kit props per world),
  `lvx_run.js` (build hook, camera, checkpoints, respawn, finish, bot, dev helpers), `levels/*.js` (one file per level/world).
- Build: `node tools/build_lvx.js` (from `overhaul/`) inserts everything as one `<script>` between `<!-- LVX BEGIN/END -->` in
  both `index.html` and `index_blender.html`.
- Play: `node serve.mjs` in `Desktop\Rumble`, open `http://localhost:8090/overhaul/index.html`.
- Dev console: `LVX.test('2-1')` (start + bot), `LVX.stat()`, `LVX.suite(['2-1','2-2'])` + `LVX.res()`, `LVX.saveManifest()`
  (writes `tools/blender/data/lv_<key>.json` via the server's `/__save`), `LVX.overlaps`.
- Art: `tools/blender/level_art.py <key> [out.glb] [preview.png] [fast]` builds `assets/levels/lv_<key>.glb` from the manifest
  (themed pillars/islands/decks/bricks/metal/ice/clouds, valley/city/spires/islands backdrop, floor, glowing crystals/windows,
  kit pieces K_Mech/K_Plank/K_Board). `sh tools/blender/build_all.sh [keys…]` builds all.
- Camera: always looks north. E/W paths = side view, N paths = behind view. The stick never remaps.

## Level list (signature mechanic)

| Level | Signature | Bot (s / deaths) |
|---|---|---|
| 1-1 Canopy Steps | bounce mushrooms | 47 / 0 |
| 1-2 Rolling River | rolling logs + sinking lilies | 56 / 0 |
| 1-3 Waterfall Chase | (kept: the hand-built GB13 cliff climb) | — |
| 2-1 Sentinel Steps | pressure plates + timed bridges (ziggurat switchbacks) | 88 / 2 |
| 2-2 Falling Hall | descending crumbles + collapsing bridge | 49 / 0 |
| 2-3 Relic Escape | sinking sand + boulders | 41 / 0 |
| 3-1 Conveyor Works | conveyor belts | 62 / 1 |
| 3-2 Furnace Floor | steam vents + fire, lava floor | 100 / 2 |
| 3-3 Scrapline Gauntlet | blinking energy platforms + falling rivets | 72 / 1 |
| 4-1 Skybridge Rise | updrafts + gusts | 46 / 0 |
| 4-2 Storm Relic Run | diving birds + rope bridge | 44 / 0 |
| 4-3 Core Ascent | blades + lifts in a volcano | 73 / 1 |
| 5-1 Glowcap Cavern | darkness + crystal plates that light bridges | 48 / 0 |
| 5-2 Minecart Ravine | rail carts + shattering planks | 49 / 0 |
| 5-3 Crystal Collapse | falling stalactites + blinking crystals | 49 / 0 |
| 6-1 Snowstep Cliffs | slippery ice + snowballs | 41 / 0 |
| 6-2 Frozen Falls | icicles + sinking slush | 61 / 0 |
| 6-3 Avalanche Ridge | big snowballs + collapsing bridge | 42 / 2 |
| 7-1 Firefly Bog | darkness + lantern plates + lilies | 45 / 0 |
| 7-2 Rootmaze Hollow | sliding roots + toadstools | 60 / 1 |
| 7-3 Croaker Swamp | gas vents + frogs + mud | 60 / 1 |
| 8-1 Rooftop Run | awning bounces + gusts | 48 / 0 |
| 8-2 Gear Tower | gear platforms (orbits) | 59 / 0 |
| 8-3 Neon Clockworks | blinking neon + timed switches + pendulums | 80 / 2 |
| Bosses / 9-1 | unchanged arenas | — |

## Bot suite (2026-12-06, re-run after polish pass 2)

All 23 LVX levels finish with the keyboard bot in one suite run (`LVX.suite([...])`). Deaths are bot timing, not blocked routes.
Fixes that got there: blades (reach ±4 m, bot waits 4.8 m away and follows the blade), phase clouds (bot needs 1.4 s of "on" left),
and the old RR45 corridor plan (darts/pistons/clouds/beats/lava/padSink/arena) is blanked while an LVX level builds.
Armored beetles: a stomp now bounces you off over the shell along the lane (before, landing on one from a spring bounced you
in place until it hurt you — 1-1 CP2 and 3-3 CP3 failed that way); those two beetles also moved off the landing spots.
Dressing: floor props are capped by real size (14 m near the lanes, 26 m far away) — the temple pyramid used to swallow the camera.

## Next

- Blender art is built for all 23 levels (`assets/levels/lv_<key>.glb`). Spot-checked in game at 844×390: 2-1, 3-1, 5-1, 6-2, 8-2 look right.
  If a layout changes: re-save its manifest (`LVX.saveManifest()` with that level loaded), rebuild its GLB, bump ASSET_VER.
- Polish pass 2 (2026-12-06): `LV.placeBonus` adds crate stashes (basic/metal/mystery, a bounce crate with a pickup column) on
  wide pads off the lane and pickup lines on bare walkways → 9–20 crates per level. 1-1, 5-1, 6-2, 7-1, 7-3, 8-1, 8-3 got an extra
  final section + checkpoint (now 206–237 m). Every level except 1-1, 2-1, 3-1, 4-1, 8-2 has its own mood. Camera keep-out strip for
  big props widened (E/W lanes ±14 m, 26 m toward the camera; N lanes ±9 m, 20 m).
- Blender polish pass 3 (2026-12-06, level_art.py): soft caps roll over the edge as a lip (grass tufts, snow cornices with icicles),
  grass/moss drips down the sides; vines with leaves on jungle/marsh pillars; frost rock is dark slate so snow tops read; factory
  edges get a yellow/black hazard band, clock a brass strip, temple/citadel capstones; core/citadel edges an ember seam, crystal a faint
  cyan seam; foam (water/swamp) or a glowing rim (lava) where pillars meet the floor, plus boulders; rain streaks + stronger strata in
  the bake; tree silhouettes on the hills (round crowns / snowy pines); pitched roofs (clock) and smokestacks (factory) in the cities.
  Game side: LV_Glow + LV_Foam are now loaded (glow was never shown before), Glow is drawn unlit with vertex colours, and LV_Rocks/LV_Kit
  get a world-space triplanar detail noise (the bake is only ~16 px/m, so close-ups were blurry).
- Polish pass 4 (2026-12-06): Blender obstacle kit tools/blender/obstacle_kit.py -> assets/models/props/lvx_obstacles.glb (mushroom/coil springs, vent grates, spikes, stone/metal crushers, spiked log rams on chains, logs, barrels, gears, girders, icicles, stalactites, rivets), swapped in by src/lvx_obstacles.js (LV.dressObs after each build). Backdrops: tiered towers with lit windows, workshops/stacks/water tanks, clock towers, basalt spires with lava cracks, citadel castle towers, trees on sky islands, cave crystal clusters, temple pyramids/columns/obelisks/palms. Grass tufts, outcrops, nailed planks; animated water/lava floor shader (floorMat).
- Polish pass 5 (2026-12-06, "no primitive assets"): obstacle_kit.py now has 38 pieces. New: O_LilyPad (notched leaf, veins, curled rim) + O_Lotus,
  O_Slab (carved mech slab with brass corners + glowing ring rune, tinted per theme) + O_Trim (glow band) for phase/timed/orbit platforms and the
  mover glow strip, O_ButtonCap (faceted lens), O_Sink_Sand/Snow/Mud (quicksand pits: funnel, ripples, stone rim), O_Snowball, O_Boulder,
  O_FanBase + spinning O_FanBlades (updraft), O_Geyser vent, O_Jet (rippled column for geyser/updraft/push), O_Swirl (updraft wisps),
  O_Gem (cut gem on the finish gate), O_Halo (mystery crate ring), O_Bolt (shooter shot), O_BeltRail + spinning O_BeltRoller.
  Pieces whose material the game animates (glow edges, button colour, jets' opacity, gem) only lend their geometry (`regeo`), so the
  mechanics' colour/visibility logic is untouched. Belt texture redone (128×256 rubber with ribs, studs, worn chevron) and now rotated in
  UV space — the old plane rotation swapped width and depth. Detail shader v2 (`LV.detailMat(m,'rock'|'kit')`): 3-octave triplanar grain,
  macro tint, ridged cracks on rock, and a bump normal from the noise gradient (skipped on the "low" tier); also applied to the kit.
  `__inv()` in overhaul_design/dev_helpers.js lists any primitive mesh still visible: only decals remain (round shadows, the "?" plates).
  Bot suite NOT re-verified after pass 5: the machine throttled every game window to 0–9 fps (screen likely locked; the untouched repo game ran at 2 fps too).
  At that rate 1-1, 1-2, 2-1, 2-2, 3-2, 3-3 still finished; 2-3, 3-1, 4-1 died on hazard timing. Mechanics code is unchanged apart from extra
  data fields, but re-run `LVX.suite` at normal fps before trusting it (overhaul_design/suite_runner.html in Edge if the pane is throttled).
- Per-level moods so levels inside a world differ: 1-2 golden afternoon, 2-3 sunset, 3-3 smog dusk, 4-2 storm grey, 6-3 overcast, 8-3 neon night.
- Polish ideas: tighten the camera strip for big city/factory props (8-2's houses edge into the lower right), 3-2 is long (100 s for the bot),
  per-level sky/fog variety inside a world, more enemy variety, boss arenas in LVX style, maybe redo 1-3 in LVX.

## Fix + optimisation pass (2026-12-06)

- Enemies sunk into the floor: `LV.groundEnemies` measures each rigged model's real (skinned) lowest point once and lifts it onto the collider. All 52 walkers/guards now within 0.2 m.
- Side movement: verified with keys and the touch stick (full stick = 9.8 m/s sideways); nothing clamps you, you can walk off any edge and fall to a respawn.
- Walls: `LV.deepen` extends every static platform collider down as far as its rock art (stops 4.4 m above a walkway below), so you can't walk into a pillar's side.
- Graphics: kit pines were squashed by the engine's "chunky tree" scale and showed as flat green sheets — now uniform. Old corridor mist planes hidden on LVX levels.
- Performance: floor props chunked in 80 m cells with frustum culling, fewer/closer props on low/med, no shadows from floor props; world_dress.glb and jungle_kit.glb decimated (decimate_kit.py). 8-3 1285k → 739k tris, 3-1 1147k → 684k, 2-1 808k → 647k. Draw calls rose ~20–40 % (more, smaller instanced meshes).
- Measured in Edge, high tier, 844×390 (fps / triangles): 1-1 46.6→46.2 / 793k→800k, 2-1 50.2→52.9 / 808k→647k, 3-1 56.4→59.7 / 1147k→691k, 4-1 60→60, 5-1 29.2→60 / 414k→406k, 8-3 49.3→58.5 / 1285k→744k. 1-1 is the heaviest left (every cell is in view).
- 3-1: the two spike strips on the last 5 m/s belt were in anti-phase (you had to stop between them against the belt); the second now drops as you arrive (phase 2.4).
- Bot suite re-run at 60 fps after all of this: all 23 LVX levels finish (3-1 after the spike fix).

## Placement + streaming + shake pass (2026-12-06, second request)

- Shaking: every crusher/dropper shook the screen on every slam wherever you were. Now `LV.shakeAt` (within 12 m, fading).
- Set dressing rewritten (see CLAUDE.md "Set dressing"): no more random angles; guard rails sit on the back edge in line with it; corner groups; mirrored pairs framing checkpoints; props never on belts, buttons, sinks, near enemies, pickups or the route. Valley: groves, rock groups, streets/yards of man-made pieces, ≤2 landmarks. Removed C_Geode (read as blue tubes).
- Level art split into 64 m sections + fog-distance culling of sections and prop cells ("streaming"); phone tiers use light tree models far out.
- Found and fixed: an old art loader in lvx_run.js overrode the real one, so the detail shader, living water/lava floor, foam and unlit glow from passes 3–5 never showed. They do now.
- Triangles (high tier): 2-1 647k → 504k, 3-1 691k → 461k, 8-3 744k → 499k, 1-1 ~840k (groves, all in view).
- Bot suite: all 23 finish (8-3 needed a re-run at full fps: OK, 1 death). Edge fps (high): 1-1 42, 2-1 52, 3-1/4-1/5-1/8-3 60, 1-2 50, 6-1 60.

## Final polish pass (2026-12-06, third request)

- UI: new tabbed How to Play (src/lvx_ui.js), Graphics = Auto/Low/Medium/High/Ultra with hints, FPS counter toggle, frosted backdrop behind overlays, level select overlap fixed.
- Primitive audit (`__inv` on all 23): only decals remain. Fire jets now use the Blender flame (window.FIRE fix). Pendulum rams hang from new O_Post/O_Beam gantries.
- Ultra: valley props to 75 m.
- Bot suite: all 23 finish (4-2 re-run alone at 60 fps after the pane stole frames: OK, 0 deaths).
- Edge fps (high): 1-1 54.6, 2-1 53.8, 3-1 60, 4-3 60, 5-1 59.4, 8-3 60.

## Pads, edges and UI v3 (2026-12-06, fourth request)

- Jump pads up to 2.8 m across (were 1.7 m), trigger radius matches.
- Edge guard: you can't walk off into a deadly drop any more; landing grace .34 m. Intentional drops to a lower platform still work.
- UI v3: menu, level select (world rail + cards), settings (tabs, segmented graphics, FPS), How to Play, pause panel, results card, game over, HUD + touch restyle (src/lvx_ui.js).

## Lane lock (2026-12-06, fifth request)

- Side-view (east–west) paths: forward/back only, held on the centre line, so you can't fall off the near/far side. Forward paths keep left/right. Pads and branch paths stay free.
- Side-lane pickups/crates on the centre line, crates never stacked there (3-1 had a 3.2 m crate wall). Bot spins crates and shooters in its way (1-1's owl shooter on the path).
- Bot suite: all 23 finish.

## New enemies, batch 5 (2026-12-06)

- TRELLIS (multi-view: front/side/back from reference/Enemies) → clean_enemies.py → polish_enemies.py → rig_enemies.py: **boltbot** (stiff robot march, zap), **buzzdrone** (spinning rotors, lunge), **sheep** (bouncy trot, horn ram; cleaner turns it 180°).
- Factory levels: walkers are boltbots (armoured ones = spin only), shooters are buzzdrones. Sky levels: walkers are sheep. 4-1: the checkpoint moved to the landing side, the sheep patrols the far end.
- Kite and soldier: the free ZeroGPU quota ran out after three models; run `enemy_models/generate_queue.sh` again after the reset (it skips finished ones).

## Pickup counts and unique levels (2026-12-06, sixth request)

- Pickups: every level had 2 apples past the goal (the last platform's apples ran past `goal(-6)`); `B.goal` now removes pickups beyond the gate. The total counts what can really be collected: loose pickups + 5 per mystery crate (always 5 now; the extra-life chance stays) + 1 per basic/metal crate. Audit: `tools/dev/audit_apples.js`.
- Results card: Enemies defeated and Deaths tiles (4 × 2 grid, fits 844×390).
- New mechanics (src/lvx_mech3.js): sweeper, cannon, tide, gate. Blender models in obstacle_kit.py: O_SweepPost/Log/Blade/Beam, O_CannonBase/Tube, O_GateBar/Beam; tide water = scrolling ripple material.
- Every level now has its own signature and shape (redesigned: 1-2, 2-3, 3-3, 4-3, 5-1, 5-2, 5-3, 6-1, 6-2, 6-3, 7-1, 7-2, 7-3, 8-1, 8-2, 8-3; level art rebuilt for all of them):

| Level | Signature | Shape |
|---|---|---|
| 1-1 | jump pads | mixed, original |
| 1-2 | lily pads + rolling logs | river side-scroller, down then up |
| 2-1 | buttons + timed platforms | original |
| 2-2 | crumbling floors + bridges | original |
| 2-3 | sweepers | climb out of the tomb, behind view |
| 3-1 | conveyor belts | original |
| 3-2 | geysers + fire | original |
| 3-3 | cannons | island hopping north |
| 4-1 | updrafts + wind | original |
| 4-2 | blinking platforms + divers | original |
| 4-3 | pendulum blades + lifts | vertical tower |
| 5-1 | darkness (lantern, blackout gallery) | winding cave with a two-route hub |
| 5-2 | minecart rails | ravine side-scroller, down then up |
| 5-3 | falling crystals + collapsing bridges | escape north, one long side crossing |
| 6-1 | ice + wind gusts | cliff side-scroller climbing east |
| 6-2 | sliding ice ledges | vertical climb beside the frozen falls |
| 6-3 | snowball avalanche | ridge run north on wide lanes |
| 7-1 | tide (bog floods and drains) | bog side-scroller |
| 7-2 | root maze, 3 junctions | hub/maze with alternative routes |
| 7-3 | enemy gates (frog clearings) | arenas north |
| 8-1 | steam vents + diving drones | rooftop side-scroller |
| 8-2 | orbiting gears | vertical tower |
| 8-3 | sweepers + crushers finale | gauntlet north, side-on finish |

- Engine fixes found on the way: push `head`/`gap` options (wind did nothing on lane-locked side paths); `B.branch` restores the main route by content (a branch spring leaked into the bot route); cannon flight follows the exact arc and stops on landing; blade bot timing on west/north blades; gate counts the foes placed before it (`B._foes`), spans the platform, 5.8 m tall; lane lock resets on level start/respawn (pressing Next dropped Rumble off the new start and cost a life).
