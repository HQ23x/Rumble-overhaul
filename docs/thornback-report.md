# Thornback resculpt: report

Development branch only. Not merged, not published.

## Cost, before and after

| | Original | Before this work | New mobile (used by the game) | New high quality |
|---|---|---|---|---|
| Triangles | 7,998 | 7,998 | 10,229 | 21,379 |
| Vertices | 8,431 | 8,431 | 8,179 | 14,863 |
| Textures | 1 at 512 | 1 at 1024 | 3 at 1024 | 3 at 2048 |
| Texture memory (with mipmaps) | 1.3 MB | 5.3 MB | 16 MB | 64 MB |
| File size | 602 KB | 896 KB | 899 KB | 2,273 KB |
| Meshes / materials / main-pass draw calls | 1 / 1 / 1 | 1 / 1 / 1 | 1 / 1 / 1 | 1 / 1 / 1 |

Textures: colour, normal, and one shared picture for occlusion and roughness.
To see the high-quality version in the game, add `?thornback=hq` to the address.

## Animation check

Skeleton, bone names, bind pose and all ten clips are byte-for-byte the original data.
Each clip was measured at 24 moments and looked at from several angles.
Stretch = the worst any edge grows (1 = none). Middle feet = lowest point, as a share of body height (0 = ground).

| Clip | Stretch, original | Stretch, new | Middle feet, original | Middle feet, new |
|---|---|---|---|---|
| Idle | 1.8x | 1.4x | +0.01 | +0.01 |
| Walk | 6.7x | 1.7x | -0.12 | -0.04 |
| Windup | 14.0x | 2.2x | -0.08 | -0.03 |
| Charge | 18.2x | 2.1x | -0.20 | -0.07 |
| Stunned | 12.1x | 2.1x | -0.22 | -0.09 |
| Roar | 4.7x | 1.5x | -0.02 | -0.01 |
| Dig | 18.0x | 2.6x | -0.28 | -0.08 |
| Roots | 11.5x | 1.9x | -0.07 | -0.01 |
| Hurt | 2.3x | 1.4x | -0.04 | -0.04 |
| Defeat | 8.8x | 2.3x | -0.12 | -0.03 |

Fixed: the middle legs were pulled half by the front leg bones and half by the rear ones, which smeared them in most clips.
Each of the six legs now moves as one piece.

## In the game

- All 12 missions pass with the test robot, including the boss fight, which takes the same 16.1 s as before.
- Collision sizes, timing and boss behaviour were not changed. Lighting and post-processing were not changed.
- The foot-height table for Thornback in `island/quests.js` was measured again for the new model.
- The arena is nearly flat (slope up to 0.08); he sits correctly there. Steeper ground was not tested.

## Known limits

- Not tested on a real iPhone. Triangles rise by about 2,200, and normal mapping costs more per pixel than before.
- While charging, a foot can dip or lift by up to about 0.3 m (he is 3.3 m tall) for a moment: the clip itself does this, and the game corrects the average only.
- The body is mirrored left to right to double texture sharpness; leaves and thorns vary by side.
- The original's few pale blue-grey patches on the rear legs were folded into the forest green.
