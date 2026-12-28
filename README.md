# Rumble Run: the island

A 3D platformer for phone and desktop, in the browser. One open island instead of straight levels: 12 lanterns to light, in any order.

**Play:** <https://hq23x.github.io/Rumble-overhaul/> (turn the phone sideways)

## Controls

| | Phone | Keyboard |
|---|---|---|
| Run | Left thumb | WASD |
| Camera | Drag on the right | Arrow keys or drag |
| Jump, double jump | JUMP | Space |
| Glide | Third press, hold | Third press, hold |
| Wall jump | JUMP at a wall | Space at a wall |
| Spin | SPIN | F or E |
| Slide, or slam in the air | SLIDE | Shift |

Tap the lantern counter for the list of missions.

## Files

```
index.html          page, buttons and panels
island/land.js      shape of the island, plants, buildings, water, sky
island/valley.js    Rumble's movement, camera, controls, main loop
island/quests.js    missions, enemies, Thornback, friends, animals
island/rumble.js    loads and animates Rumble
kit/                paper-craft plants, props and shaders, from the first game
lib/                three.js r128 and its model loader
assets/models/      Rumble, enemies, Thornback, animals
tools/test/         a robot that plays every mission
```

Run it locally with `python3 -m http.server` in this folder. Progress is kept in the browser.

The kit and models were copied from [Rumble-run](https://github.com/HQ23x/Rumble-run), branch `open-valley`, commit `b80910e`. The game that used to be here is in this repository's history at commit `2a6e333`.
